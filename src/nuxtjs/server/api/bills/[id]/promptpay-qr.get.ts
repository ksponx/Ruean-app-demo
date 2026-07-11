import QRCode from 'qrcode'

// GET /bills/:id/promptpay-qr → EMVCo PromptPay payload + QR image (data URL)
export default defineEventHandler(async (event) => {
  const profile = requireProfile(event)
  const bill = findBill(getRouterParam(event, 'id')!)
  if (!bill) throw createError({ statusCode: 404, statusMessage: 'Bill not found' })
  assertAddressAccess(profile, bill.address_id)

  const promptpayId = project().promptpay_id
  if (!promptpayId) throw createError({ statusCode: 400, statusMessage: 'Project has no PromptPay id' })

  const amountBaht = bill.amount / 100
  const payload = promptPayPayload(promptpayId, amountBaht)
  const qr = await QRCode.toDataURL(payload, { margin: 1, width: 320 })
  return { payload, qr, amount: bill.amount, amount_baht: amountBaht, promptpay_id: promptpayId }
})
