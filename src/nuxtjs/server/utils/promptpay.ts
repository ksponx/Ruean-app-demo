// PromptPay EMVCo QR payload generator (spec §6.4).
// Produces the standard Thai PromptPay QR string for a receiver id + amount.

function tlv (id: string, value: string) {
  return id + value.length.toString().padStart(2, '0') + value
}

function crc16 (payload: string) {
  let crc = 0xffff
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? (crc << 1) ^ 0x1021 : crc << 1
      crc &= 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

function formatTarget (id: string): string {
  const t = id.replace(/\D/g, '')
  if (t.length >= 15) return tlv('03', t)                                   // e-wallet
  if (t.length >= 13) return tlv('02', t)                                   // national id / tax id
  const mobile = ('0000000000000' + ('66' + t.replace(/^0/, ''))).slice(-13) // mobile → 13 digits
  return tlv('01', mobile)
}

/**
 * @param promptpayId receiver PromptPay id (mobile / national id / e-wallet)
 * @param amountBaht  amount in THB (e.g. 1575.00). Omit for a static QR.
 */
export function promptPayPayload (promptpayId: string, amountBaht?: number): string {
  const merchant = tlv('29', tlv('00', 'A000000677010111') + formatTarget(promptpayId))
  let out =
    tlv('00', '01') +
    tlv('01', amountBaht != null ? '12' : '11') +
    merchant +
    tlv('53', '764') +           // THB
    (amountBaht != null ? tlv('54', amountBaht.toFixed(2)) : '') +
    tlv('58', 'TH')
  out += '6304'                  // CRC id + length, value computed over this prefix
  return out + crc16(out)
}
