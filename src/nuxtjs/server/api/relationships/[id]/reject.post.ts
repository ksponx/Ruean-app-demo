// POST /relationships/:id/reject  (staff) { reason }
export default defineEventHandler(async (event) => {
  requireStaff(event)
  const body = await readBody(event)
  const rel = findRelationship(getRouterParam(event, 'id')!)
  if (!rel) throw createError({ statusCode: 404, statusMessage: 'Relationship not found' })
  if (rel.status !== 'pending') throw createError({ statusCode: 409, statusMessage: 'Not pending' })

  rel.status = 'rejected'
  const reason = body?.reason || 'ไม่ระบุเหตุผล'
  await notifyProfile(rel.profile_id, 'relationship.rejected', `คำขอเข้าห้องของคุณไม่ได้รับการอนุมัติ: ${reason}`, 'relationship', rel.id)
  return { relationship: rel, reason }
})
