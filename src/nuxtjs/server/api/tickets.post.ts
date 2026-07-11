import type { MaintenanceTicket, TicketLocation } from '~/types/domain'

// POST /tickets  (resident) { address_id, title, detail, location, photo_urls?, scheduled_at? }
export default defineEventHandler(async (event) => {
  const profile = requireProfile(event)
  const body = await readBody(event)
  const rel = db.relationships.find(r => r.profile_id === profile.id && r.address_id === body?.address_id && r.status === 'active')
  if (!rel) throw createError({ statusCode: 403, statusMessage: 'No active membership for this unit' })
  if (!body?.title || !body?.detail) throw createError({ statusCode: 400, statusMessage: 'title and detail required' })

  const ticket: MaintenanceTicket = {
    id: newId(),
    relationship_id: rel.id,
    title: String(body.title).trim(),
    detail: String(body.detail).trim(),
    photo_urls: Array.isArray(body.photo_urls) ? body.photo_urls : [],
    location: (body.location as TicketLocation) === 'common_area' ? 'common_area' : 'in_unit',
    status: 'open',
    scheduled_at: body.scheduled_at || null,
    created_at: nowISO()
  }
  db.tickets.push(ticket)
  return ticketView(ticket)
})
