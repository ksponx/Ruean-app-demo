// GET /bills?address_id=&status=  — resident sees own units, staff sees all
export default defineEventHandler((event) => {
  const profile = requireProfile(event)
  const q = getQuery(event)
  const staff = isStaff(profile.id)

  let list = db.bills
  if (staff) {
    if (q.address_id) list = list.filter(b => b.address_id === q.address_id)
  } else {
    const mine = activeAddressIds(profile.id)
    list = list.filter(b => mine.includes(b.address_id))
    if (q.address_id) {
      assertAddressAccess(profile, String(q.address_id))
      list = list.filter(b => b.address_id === q.address_id)
    }
  }
  if (q.status) list = list.filter(b => b.status === q.status)
  return list
    .slice()
    .sort((a, b) => b.period.localeCompare(a.period) || a.due_date.localeCompare(b.due_date))
    .map(billView)
})
