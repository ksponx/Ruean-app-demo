// GET /contractors → active contractors for the project
export default defineEventHandler((event) => {
  requireProfile(event)
  return db.contractors.filter(c => c.active)
})
