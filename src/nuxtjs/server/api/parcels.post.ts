import type { Parcel } from '~/types/domain'

// POST /parcels  (staff intake) → logs a parcel + notifies the unit
export default defineEventHandler(async (event) => {
  const { profile } = requireStaff(event)
  const body = await readBody(event)
  const address = findAddress(body?.address_id)
  if (!address) throw createError({ statusCode: 400, statusMessage: 'address_id required' })

  const parcel: Parcel = {
    id: newId(),
    address_id: address.id,
    carrier: body.carrier?.trim() || undefined,
    tracking_no: body.tracking_no?.trim() || undefined,
    note: body.note?.trim() || undefined,
    photo_url: body.photo_url || undefined,
    status: 'pending',
    arrived_at: nowISO(),
    logged_by: profile.id
  }
  db.parcels.push(parcel)

  const carrier = parcel.carrier ? ` (${parcel.carrier})` : ''
  await notifyUnit(address.id, 'parcel.created', `📦 พัสดุถึงแล้ว${carrier} สำหรับ ${unitLabel(address)} — มารับได้ที่นิติบุคคล`, parcel.id)
  return parcelView(parcel)
})
