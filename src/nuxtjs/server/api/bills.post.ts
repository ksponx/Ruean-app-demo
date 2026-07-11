import type { Bill, BillType } from '~/types/domain'

// POST /bills  (staff)
//   single: { address_id, type, name, amount, period, due_date }
//   batch:  { batch:true, type:'common_fee', period, due_date }  → one per unit (area_sqm × rate)
export default defineEventHandler(async (event) => {
  const { profile } = requireStaff(event)
  const body = await readBody(event)

  const exists = (addressId: string, type: BillType, period: string) =>
    ['common_fee', 'water', 'electricity'].includes(type) &&
    db.bills.some(b => b.address_id === addressId && b.type === type && b.period === period && b.status !== 'void')

  if (body?.batch) {
    const type: BillType = body.type || 'common_fee'
    const period = body.period as string
    const due_date = body.due_date as string
    if (!period || !due_date) throw createError({ statusCode: 400, statusMessage: 'period and due_date required' })
    const rate = Number(project().settings?.common_fee_rate_satang_per_sqm ?? 3500)
    const label = thaiMonthLabel(period)

    const created: Bill[] = []
    for (const a of db.addresses) {
      if (exists(a.id, type, period)) continue
      const amount = type === 'common_fee' ? Math.round((a.area_sqm || 0) * rate) : Number(body.amount || 0)
      const bill: Bill = {
        id: newId(), address_id: a.id, type, name: `${billTypeLabel(type)} ${label}`,
        amount, period, due_date, status: 'unpaid', issued_by: profile.id
      }
      db.bills.push(bill)
      created.push(bill)
      await notifyUnit(a.id, 'bill.created', `💳 มีบิลใหม่: ${bill.name} ยอด ${(amount / 100).toLocaleString()} บาท กำหนดชำระ ${due_date}`, bill.id)
    }
    return { created: created.length, bills: created.map(billView) }
  }

  // single
  const { address_id, type, name, amount, period, due_date } = body || {}
  if (!findAddress(address_id)) throw createError({ statusCode: 400, statusMessage: 'address_id required' })
  if (!amount || !period || !due_date) throw createError({ statusCode: 400, statusMessage: 'amount, period, due_date required' })
  if (exists(address_id, type, period)) throw createError({ statusCode: 409, statusMessage: 'Bill already exists for this unit/type/period' })

  const bill: Bill = {
    id: newId(), address_id, type: type || 'other',
    name: name || `${billTypeLabel(type || 'other')} ${thaiMonthLabel(period)}`,
    amount: Number(amount), period, due_date, status: 'unpaid', issued_by: profile.id
  }
  db.bills.push(bill)
  await notifyUnit(address_id, 'bill.created', `💳 มีบิลใหม่: ${bill.name} ยอด ${(bill.amount / 100).toLocaleString()} บาท กำหนดชำระ ${due_date}`, bill.id)
  return billView(bill)
})
