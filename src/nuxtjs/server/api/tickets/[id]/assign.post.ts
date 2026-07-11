// POST /tickets/:id/assign  (staff) { contractor_id, scheduled_at? }
export default defineEventHandler(async (event) => {
  const { profile } = requireStaff(event)
  const body = await readBody(event)
  const ticket = findTicket(getRouterParam(event, 'id')!)
  if (!ticket) throw createError({ statusCode: 404, statusMessage: 'Ticket not found' })
  const contractor = db.contractors.find(c => c.id === body?.contractor_id && c.active)
  if (!contractor) throw createError({ statusCode: 400, statusMessage: 'valid contractor_id required' })

  ticket.contractor_id = contractor.id
  ticket.status = 'assigned'
  ticket.assigned_by = profile.id
  if (body?.scheduled_at) ticket.scheduled_at = body.scheduled_at

  const rel = findRelationship(ticket.relationship_id)
  if (rel) await notifyProfile(rel.profile_id, 'ticket.assigned',
    `🔧 งานซ่อม "${ticket.title}" มอบหมายให้ ${contractor.name} โทร ${contractor.phone}`, 'ticket', ticket.id)
  return ticketView(ticket)
})
