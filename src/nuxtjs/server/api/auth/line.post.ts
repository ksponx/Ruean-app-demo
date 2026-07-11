import type { Profile } from '~/types/domain'

// POST /auth/line  { id_token }  → { jwt, profile, relationships, staff_roles }
// Demo mode also accepts { demoProfileId } or { demoNew:true, name? }.
export default defineEventHandler(async (event) => {
  const cfg = useRuntimeConfig()
  const body = await readBody(event)
  let profile: Profile | undefined

  if (body?.id_token) {
    const claims = await verifyLineIdToken(body.id_token)
    profile = upsertProfileFromLine(claims)
  } else if (cfg.demoMode === 'true' && body?.demoNew) {
    const id = newId()
    profile = { id, line_user_id: 'Udemo_' + id.slice(0, 8), name: body.name || 'ผู้ใช้ใหม่', email: null, phone: null, picture_url: '', notify_optout: false }
    db.profiles.push(profile)
  } else if (cfg.demoMode === 'true' && body?.demoProfileId) {
    profile = findProfile(body.demoProfileId)
    if (!profile) throw createError({ statusCode: 400, statusMessage: 'Unknown demo profile' })
  } else {
    throw createError({ statusCode: 400, statusMessage: 'id_token required' })
  }

  return { jwt: issueSession(profile.id), ...mePayload(profile) }
})
