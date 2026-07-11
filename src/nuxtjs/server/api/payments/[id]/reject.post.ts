// POST /payments/:id/reject  (staff) { reason } → return bill to unpaid/overdue
export default defineEventHandler(async (event) => {
  requireStaff(event)
  const body = await readBody(event)
  const payment = db.payments.find(p => p.id === getRouterParam(event, 'id'))
  if (!payment) throw createError({ statusCode: 404, statusMessage: 'Payment not found' })
  if (payment.status !== 'submitted') throw createError({ statusCode: 409, statusMessage: 'Not pending verification' })

  payment.status = 'rejected'
  payment.reject_reason = body?.reason || 'สลิปไม่ถูกต้อง'

  const bill = findBill(payment.bill_id)
  if (bill && bill.status === 'under_review') {
    bill.status = new Date(bill.due_date) < new Date() ? 'overdue' : 'unpaid'
    await notifyUnit(bill.address_id, 'payment.rejected', `❌ การชำระเงินไม่ผ่าน: ${bill.name} — ${payment.reject_reason} กรุณาส่งสลิปใหม่`, bill.id)
  }
  return { payment, bill: bill ? billView(bill) : null }
})
