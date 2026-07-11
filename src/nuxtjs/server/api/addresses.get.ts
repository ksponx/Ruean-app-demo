// GET /addresses → unit directory. Staff get occupancy info for the full view.
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const staff = isStaff(profile.id)
  return db.addresses.map((a) => {
    const base = { id: a.id, building: a.building, floor: a.floor, room_number: a.room_number, area_sqm: a.area_sqm, unit_label: unitLabel(a) }
    if (!staff) return base
    const active = db.relationships.filter(r => r.address_id === a.id && r.status === 'active')
    const owner = active.find(r => r.role === 'owner')
    return {
      ...base,
      occupants: active.length,
      owner_name: owner ? findProfile(owner.profile_id)?.name ?? null : null,
      pending: db.relationships.filter(r => r.address_id === a.id && r.status === 'pending').length
    }
  })
})
