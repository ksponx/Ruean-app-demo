import { db, findAddress, findProfile, findRelationship, unitLabel } from './store'
import type { Bill, MaintenanceTicket, Parcel, Profile } from '~/types/domain'
import type { MePayload } from '~/types/domain'

/** Build the /me payload (profile + relationships + staff roles). */
export function mePayload (profile: Profile): MePayload {
  const relationships = db.relationships
    .filter(r => r.profile_id === profile.id && r.status !== 'ended')
    .map(r => ({
      id: r.id,
      address_id: r.address_id,
      role: r.role,
      status: r.status,
      unit_label: unitLabel(findAddress(r.address_id))
    }))
  const staff_roles = db.staffRoles
    .filter(s => s.profile_id === profile.id && s.active)
    .map(s => ({ project_id: s.project_id, role: s.role }))
  return { profile, relationships, staff_roles }
}

export function billView (b: Bill) {
  const a = findAddress(b.address_id)
  const payments = db.payments.filter(p => p.bill_id === b.id)
    .sort((x, y) => y.created_at.localeCompare(x.created_at))
  return { ...b, unit_label: unitLabel(a), room: a?.room_number, latest_payment: payments[0] ?? null }
}

export function parcelView (p: Parcel) {
  const a = findAddress(p.address_id)
  return {
    ...p,
    unit_label: unitLabel(a),
    room: a?.room_number,
    received_by_name: p.received_by ? findProfile(p.received_by)?.name ?? null : null
  }
}

export function ticketView (t: MaintenanceTicket) {
  const rel = findRelationship(t.relationship_id)
  const a = rel ? findAddress(rel.address_id) : undefined
  const reporter = rel ? findProfile(rel.profile_id) : undefined
  const con = t.contractor_id ? db.contractors.find(c => c.id === t.contractor_id) : undefined
  return {
    ...t,
    address_id: a?.id ?? null,
    unit_label: unitLabel(a),
    room: a?.room_number,
    reporter_name: reporter?.name ?? null,
    contractor: con ? { id: con.id, name: con.name, phone: con.phone, type: con.type } : null
  }
}
