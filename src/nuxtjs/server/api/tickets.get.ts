// GET /tickets?address_id=&status=  — resident sees own units' tickets, staff sees all
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const q = getQuery(event)
  const staff = isStaff(profile.id)

  let list = db.tickets
  if (!staff) {
    const mine = new Set(activeAddressIds(profile.id))
    list = list.filter((t) => {
      const rel = findRelationship(t.relationship_id)
      return rel && mine.has(rel.address_id)
    })
  }
  if (q.address_id) {
    list = list.filter((t) => {
      const rel = findRelationship(t.relationship_id)
      return rel?.address_id === q.address_id
    })
  }
  if (q.status) list = list.filter(t => t.status === q.status)
  return list
    .slice()
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(ticketView)
})
