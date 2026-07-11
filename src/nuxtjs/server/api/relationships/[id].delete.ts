// DELETE /relationships/:id → end a membership (owner of the unit, or staff)
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const rel = findRelationship(getRouterParam(event, 'id')!)
  if (!rel) throw createError({ statusCode: 404, statusMessage: 'Relationship not found' })

  const staff = isStaff(profile.id)
  const isUnitOwner = db.relationships.some(r =>
    r.address_id === rel.address_id && r.profile_id === profile.id && r.role === 'owner' && r.status === 'active')
  if (!staff && !isUnitOwner) throw createError({ statusCode: 403, statusMessage: 'Owner or staff only' })

  rel.status = 'ended'
  rel.ended_at = nowISO()
  return { relationship: rel }
})
