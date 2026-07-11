// GET /bills/:id → single bill with its payment history
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const bill = findBill(getRouterParam(event, 'id')!)
  if (!bill) throw createError({ statusCode: 404, statusMessage: 'Bill not found' })
  assertAddressAccess(profile, bill.address_id)
  const payments = db.payments.filter(p => p.bill_id === bill.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
  return { ...billView(bill), payments }
})
