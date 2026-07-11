// PATCH /me  { phone?, notify_optout? }
export default defineEventHandler(async (event) => {
  const profile = requireProfile(event)
  const body = await readBody(event)
  if (typeof body?.phone === 'string') profile.phone = body.phone.trim()
  if (typeof body?.notify_optout === 'boolean') profile.notify_optout = body.notify_optout
  return mePayload(profile)
})
