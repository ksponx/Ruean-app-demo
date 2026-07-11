import type { Relationship, UnitRole } from '~/types/domain'

// POST /relationships  { address_id, role } | { invite_code }
// Claim a unit (pending → staff approval) or redeem an invite code (auto-approve).
export default defineEventHandler(async (event) => {
  const profile = requireProfile(event)
  const body = await readBody(event)

  // ---- invite-code path: auto-approve as member/tenant ----
  if (body?.invite_code) {
    const invite = db.invites.find(i => i.code === body.invite_code)
    if (!invite) throw createError({ statusCode: 404, statusMessage: 'Invalid invite code' })
    if (new Date(invite.expires_at) < new Date()) throw createError({ statusCode: 410, statusMessage: 'Invite code expired' })
    const dup = db.relationships.find(r => r.profile_id === profile.id && r.address_id === invite.address_id && ['pending', 'active'].includes(r.status))
    if (dup) throw createError({ statusCode: 409, statusMessage: 'Already a member of this unit' })
    const rel: Relationship = {
      id: newId(), profile_id: profile.id, address_id: invite.address_id, role: invite.role,
      status: 'active', approved_by: invite.created_by, started_at: nowISO()
    }
    db.relationships.push(rel)
    return { relationship: rel, ...mePayload(profile) }
  }

  // ---- claim path: create a pending relationship ----
  const address_id = body?.address_id as string
  const role = (body?.role as UnitRole) || 'member'
  if (!address_id || !findAddress(address_id)) throw createError({ statusCode: 400, statusMessage: 'address_id required' })
  if (!['owner', 'tenant', 'member'].includes(role)) throw createError({ statusCode: 400, statusMessage: 'invalid role' })
  const dup = db.relationships.find(r => r.profile_id === profile.id && r.address_id === address_id && ['pending', 'active'].includes(r.status))
  if (dup) throw createError({ statusCode: 409, statusMessage: 'Claim already exists for this unit' })

  const rel: Relationship = { id: newId(), profile_id: profile.id, address_id, role, status: 'pending', started_at: nowISO() }
  db.relationships.push(rel)
  return { relationship: rel, ...mePayload(profile) }
})
