// POST /tickets/:id/confirm  (reporter/unit member) done → closed
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const ticket = findTicket(getRouterParam(event, 'id')!)
  if (!ticket) throw createError({ statusCode: 404, statusMessage: 'Ticket not found' })
  const rel = findRelationship(ticket.relationship_id)
  const member = rel && db.relationships.some(r => r.address_id === rel.address_id && r.profile_id === profile.id && r.status === 'active')
  if (!member && !isStaff(profile.id)) throw createError({ statusCode: 403, statusMessage: 'Not your ticket' })
  if (ticket.status !== 'done') throw createError({ statusCode: 409, statusMessage: 'Ticket is not done yet' })

  ticket.status = 'closed'
  ticket.closed_by = profile.id
  return ticketView(ticket)
})
