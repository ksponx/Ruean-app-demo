// GET /payments?status=submitted  (staff) → verification queue
export default defineEventHandler((event) => {
  requireStaff(event)
  const q = getQuery(event)
  let list = db.payments
  if (q.status) list = list.filter(p => p.status === q.status)
  return list
    .slice()
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((p) => {
      const bill = findBill(p.bill_id)
      const payer = findProfile(p.profile_id)
      return { ...p, payer_name: payer?.name ?? null, bill: bill ? billView(bill) : null }
    })
})
