// GET /tickets/:id → single ticket (reporter's unit members or staff)
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const ticket = findTicket(getRouterParam(event, 'id')!)
  if (!ticket) throw createError({ statusCode: 404, statusMessage: 'Ticket not found' })
  const rel = findRelationship(ticket.relationship_id)
  if (rel && !isStaff(profile.id)) assertAddressAccess(profile, rel.address_id)
  return ticketView(ticket)
})
