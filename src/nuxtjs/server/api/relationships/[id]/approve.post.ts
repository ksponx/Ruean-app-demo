// POST /relationships/:id/approve  (staff) → activate a pending claim
export default defineEventHandler(async (event) => {
  const { profile } = requireStaff(event)
  const rel = findRelationship(getRouterParam(event, 'id')!)
  if (!rel) throw createError({ statusCode: 404, statusMessage: 'Relationship not found' })
  if (rel.status !== 'pending') throw createError({ statusCode: 409, statusMessage: 'Not pending' })

  rel.status = 'active'
  rel.approved_by = profile.id
  rel.started_at = rel.started_at || nowISO()

  const unit = unitLabel(findAddress(rel.address_id))
  await notifyProfile(rel.profile_id, 'relationship.approved', `ยินดีต้อนรับสู่ ${unit} 🎉 บัญชีของคุณได้รับการอนุมัติแล้ว`, 'relationship', rel.id)
  return { relationship: rel }
})
