// POST /parcels/:id/receive  (staff) { received_by } → hand over a pending parcel
export default defineEventHandler(async (event) => {
  requireStaff(event)
  const body = await readBody(event)
  const parcel = db.parcels.find(p => p.id === getRouterParam(event, 'id'))
  if (!parcel) throw createError({ statusCode: 404, statusMessage: 'Parcel not found' })
  if (parcel.status !== 'pending') throw createError({ statusCode: 409, statusMessage: 'Already received' })

  // receiver must be an active member of the unit
  const receiverId = body?.received_by as string
  const ok = db.relationships.some(r => r.profile_id === receiverId && r.address_id === parcel.address_id && r.status === 'active')
  if (!receiverId || !ok) throw createError({ statusCode: 400, statusMessage: 'received_by must be an active member of the unit' })

  parcel.status = 'received'
  parcel.received_at = nowISO()
  parcel.received_by = receiverId
  return parcelView(parcel)
})
