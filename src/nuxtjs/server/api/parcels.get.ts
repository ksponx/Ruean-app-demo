// GET /parcels?address_id=&status=  — resident sees own units, staff sees all
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const q = getQuery(event)
  const staff = isStaff(profile.id)

  let list = db.parcels
  if (staff) {
    if (q.address_id) list = list.filter(p => p.address_id === q.address_id)
  } else {
    const mine = activeAddressIds(profile.id)
    list = list.filter(p => mine.includes(p.address_id))
    if (q.address_id) {
      assertAddressAccess(profile, String(q.address_id))
      list = list.filter(p => p.address_id === q.address_id)
    }
  }
  if (q.status) list = list.filter(p => p.status === q.status)
  return list
    .slice()
    .sort((a, b) => b.arrived_at.localeCompare(a.arrived_at))
    .map(parcelView)
})
