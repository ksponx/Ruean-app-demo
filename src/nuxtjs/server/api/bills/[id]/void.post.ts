// POST /bills/:id/void  (staff)
export default defineEventHandler((event) => {
  requireStaff(event)
  const bill = findBill(getRouterParam(event, 'id')!)
  if (!bill) throw createError({ statusCode: 404, statusMessage: 'Bill not found' })
  if (bill.status === 'paid') throw createError({ statusCode: 409, statusMessage: 'Cannot void a paid bill' })
  bill.status = 'void'
  return billView(bill)
})
