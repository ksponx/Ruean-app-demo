// GET /relationships?status=pending  (staff approval queue)
// GET /relationships?address_id=…    (household member list — owner or staff)
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const q = getQuery(event)

  if (q.address_id) {
    const addressId = String(q.address_id)
    const staff = isStaff(profile.id)
    const isOwner = db.relationships.some(r => r.address_id === addressId && r.profile_id === profile.id && r.role === 'owner' && r.status === 'active')
    if (!staff && !isOwner) throw createError({ statusCode: 403, statusMessage: 'Owner or staff only' })
    return db.relationships
      .filter(r => r.address_id === addressId && r.status !== 'ended' && r.status !== 'rejected')
      .map(r => ({ ...r, profile_name: findProfile(r.profile_id)?.name ?? null, unit_label: unitLabel(findAddress(r.address_id)) }))
  }

  // pending queue → staff only
  requireStaff(event)
  return db.relationships
    .filter(r => r.status === 'pending')
    .map(r => ({
      ...r,
      profile_name: findProfile(r.profile_id)?.name ?? null,
      profile_phone: findProfile(r.profile_id)?.phone ?? null,
      unit_label: unitLabel(findAddress(r.address_id))
    }))
})
