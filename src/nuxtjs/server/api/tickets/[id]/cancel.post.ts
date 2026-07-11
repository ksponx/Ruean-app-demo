// POST /tickets/:id/cancel  (reporter/unit member) while still open
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const ticket = findTicket(getRouterParam(event, 'id')!)
  if (!ticket) throw createError({ statusCode: 404, statusMessage: 'Ticket not found' })
  const rel = findRelationship(ticket.relationship_id)
  const member = rel && db.relationships.some(r => r.address_id === rel.address_id && r.profile_id === profile.id && r.status === 'active')
  if (!member) throw createError({ statusCode: 403, statusMessage: 'Not your ticket' })
  if (ticket.status !== 'open') throw createError({ statusCode: 409, statusMessage: 'Can only cancel open tickets' })

  ticket.status = 'cancelled'
  return ticketView(ticket)
})
