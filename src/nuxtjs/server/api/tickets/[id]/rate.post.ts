// POST /tickets/:id/rate  (reporter/unit member) { rating 1-5 } on done/closed
export default defineEventHandler(async (event) => {
  const profile = requireProfile(event)
  const body = await readBody(event)
  const ticket = findTicket(getRouterParam(event, 'id')!)
  if (!ticket) throw createError({ statusCode: 404, statusMessage: 'Ticket not found' })
  const rel = findRelationship(ticket.relationship_id)
  const member = rel && db.relationships.some(r => r.address_id === rel.address_id && r.profile_id === profile.id && r.status === 'active')
  if (!member) throw createError({ statusCode: 403, statusMessage: 'Not your ticket' })
  if (!['done', 'closed'].includes(ticket.status)) throw createError({ statusCode: 409, statusMessage: 'Can only rate completed work' })

  const rating = Number(body?.rating)
  if (!(rating >= 1 && rating <= 5)) throw createError({ statusCode: 400, statusMessage: 'rating must be 1–5' })
  ticket.rating = rating
  if (ticket.contractor_id) recomputeContractorRating(ticket.contractor_id)
  return ticketView(ticket)
})
