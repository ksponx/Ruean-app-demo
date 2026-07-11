import type { Contractor, ContractorType } from '~/types/domain'

// POST /contractors  (admin) → add a contractor
export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const body = await readBody(event)
  if (!body?.name || !body?.phone) throw createError({ statusCode: 400, statusMessage: 'name and phone required' })
  const contractor: Contractor = {
    id: newId(),
    project_id: project().id,
    name: String(body.name).trim(),
    type: (body.type as ContractorType) || 'general',
    detail: body.detail?.trim() || undefined,
    phone: String(body.phone).trim(),
    rating_avg: null,
    active: true
  }
  db.contractors.push(contractor)
  return contractor
})
