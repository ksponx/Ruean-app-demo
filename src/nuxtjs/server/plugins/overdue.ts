// Nightly job (spec §6.4): flip unpaid bills past due_date → overdue.
// Runs once at server start for the demo; wire to a real cron in production.
export default defineNitroPlugin(() => {
  const today = new Date()
  for (const b of db.bills) {
    if (b.status === 'unpaid' && new Date(b.due_date) < today) b.status = 'overdue'
  }
})
