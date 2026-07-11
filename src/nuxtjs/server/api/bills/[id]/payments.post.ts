import type { Payment, PaymentMethod } from '~/types/domain'

// POST /bills/:id/payments  (resident) { method, amount?, slip_url?, paid_at? }
// Records a payment attempt and moves the bill to under_review.
export default defineEventHandler(async (event) => {
  const profile = requireProfile(event)
  const bill = findBill(getRouterParam(event, 'id')!)
  if (!bill) throw createError({ statusCode: 404, statusMessage: 'Bill not found' })
  assertAddressAccess(profile, bill.address_id)
  if (['paid', 'void'].includes(bill.status)) throw createError({ statusCode: 409, statusMessage: `Bill is ${bill.status}` })

  const body = await readBody(event)
  const method = (body?.method as PaymentMethod) || 'bank_slip'
  if (!['promptpay_qr', 'bank_slip', 'cash'].includes(method)) throw createError({ statusCode: 400, statusMessage: 'invalid method' })
  if (method === 'bank_slip' && !body?.slip_url) throw createError({ statusCode: 400, statusMessage: 'slip_url required for bank_slip' })

  const payment: Payment = {
    id: newId(),
    bill_id: bill.id,
    profile_id: profile.id,
    method,
    amount: Number(body?.amount) || bill.amount,
    slip_url: body?.slip_url,
    status: 'submitted',
    paid_at: body?.paid_at || nowISO(),
    created_at: nowISO()
  }
  db.payments.push(payment)
  bill.status = 'under_review'
  return { payment, bill: billView(bill) }
})
