// POST /payments/:id/verify  (staff) → mark paid + notify payer
export default defineEventHandler(async (event) => {
  const { profile } = requireStaff(event)
  const payment = db.payments.find(p => p.id === getRouterParam(event, 'id'))
  if (!payment) throw createError({ statusCode: 404, statusMessage: 'Payment not found' })
  if (payment.status !== 'submitted') throw createError({ statusCode: 409, statusMessage: 'Not pending verification' })

  payment.status = 'verified'
  payment.verified_by = profile.id

  const bill = findBill(payment.bill_id)
  if (bill) {
    bill.status = 'paid'
    bill.paid_at = nowISO()
    await notifyUnit(bill.address_id, 'payment.verified', `✅ ยืนยันการชำระเงินแล้ว: ${bill.name} — ขอบคุณค่ะ`, bill.id)
  }
  return { payment, bill: bill ? billView(bill) : null }
})
