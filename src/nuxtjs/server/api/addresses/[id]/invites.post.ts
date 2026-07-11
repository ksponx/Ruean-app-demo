// POST /addresses/:id/invites → owner or staff issues a time-limited invite code
export default defineEventHandler(async (event) => {
  const profile = requireProfile(event)
  const addressId = getRouterParam(event, 'id')!
  if (!findAddress(addressId)) throw createError({ statusCode: 404, statusMessage: 'Address not found' })

  const staff = isStaff(profile.id)
  const isUnitOwner = db.relationships.some(r =>
    r.address_id === addressId && r.profile_id === profile.id && r.role === 'owner' && r.status === 'active')
  if (!staff && !isUnitOwner) throw createError({ statusCode: 403, statusMessage: 'Owner or staff only' })

  const body = await readBody(event).catch(() => ({}))
  const role = body?.role === 'tenant' ? 'tenant' : 'member'
  const code = Math.random().toString(36).slice(2, 8).toUpperCase()
  const expires_at = new Date(Date.now() + 7 * 864e5).toISOString()
  db.invites.push({ code, address_id: addressId, role, expires_at, created_by: profile.id })
  return { code, role, expires_at }
})
