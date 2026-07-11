import type { Bill, PaidBy, TicketStatus } from '~/types/domain'

// POST /tickets/:id/status  (staff) { status, amount?, paid_by? }
// Marking `done` with paid_by=resident + amount auto-issues an 'other' bill (spec §6.2).
export default defineEventHandler(async (event) => {
  const { profile } = requireStaff(event)
  const body = await readBody(event)
  const ticket = findTicket(getRouterParam(event, 'id')!)
  if (!ticket) throw createError({ statusCode: 404, statusMessage: 'Ticket not found' })

  const status = body?.status as TicketStatus
  const allowed: TicketStatus[] = ['in_progress', 'done']
  if (!allowed.includes(status)) throw createError({ statusCode: 400, statusMessage: 'status must be in_progress or done' })
  if (status === 'done' && !ticket.contractor_id) throw createError({ statusCode: 409, statusMessage: 'assign a contractor first' })

  ticket.status = status
  if (typeof body?.amount === 'number') ticket.amount = body.amount
  if (body?.paid_by) ticket.paid_by = body.paid_by as PaidBy

  const rel = findRelationship(ticket.relationship_id)

  if (status === 'done' && ticket.paid_by === 'resident' && ticket.amount && rel) {
    const bill: Bill = {
      id: newId(), address_id: rel.address_id, type: 'other',
      name: `ค่าซ่อม: ${ticket.title}`, amount: ticket.amount,
      period: nowISO().slice(0, 10), due_date: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
      status: 'unpaid', issued_by: profile.id
    }
    db.bills.push(bill)
    await notifyUnit(rel.address_id, 'bill.created', `💳 ค่าซ่อมจากงาน "${ticket.title}" ยอด ${(bill.amount / 100).toLocaleString()} บาท`, bill.id)
  }

  if (rel) await notifyProfile(rel.profile_id, `ticket.${status}`,
    status === 'done' ? `✅ งานซ่อม "${ticket.title}" เสร็จแล้ว กรุณายืนยันและให้คะแนน` : `🛠 งานซ่อม "${ticket.title}" กำลังดำเนินการ`, 'ticket', ticket.id)
  return ticketView(ticket)
})
