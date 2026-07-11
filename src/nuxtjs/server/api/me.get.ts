// GET /me → profile + relationships + staff roles
export default defineEventHandler((event) => {
  return mePayload(requireProfile(event))
})
