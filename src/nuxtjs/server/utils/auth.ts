import { createHmac, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import { db, findProfile, isStaff, newId, nowISO } from './store'
import type { Profile } from '~/types/domain'

// ---------------------------------------------------------------------------
// Session token — a compact HMAC-signed token (JWT-ish) issued by our backend
// after LINE verification. Payload: { sub: profile_id, iat, exp }.
// ---------------------------------------------------------------------------
const b64url = (b: Buffer | string) =>
  Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const fromB64url = (s: string) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64')

export function issueSession (profileId: string): string {
  const secret = useRuntimeConfig().jwtSecret
  const payload = b64url(JSON.stringify({ sub: profileId, iat: Date.now(), exp: Date.now() + 7 * 864e5 }))
  const sig = b64url(createHmac('sha256', secret).update(payload).digest())
  return `${payload}.${sig}`
}

function verifySession (token: string): string | null {
  const secret = useRuntimeConfig().jwtSecret
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return null
  const expected = b64url(createHmac('sha256', secret).update(payload).digest())
  const a = Buffer.from(sig), b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const data = JSON.parse(fromB64url(payload).toString())
    if (!data.sub || data.exp < Date.now()) return null
    return data.sub as string
  } catch { return null }
}

// ---------------------------------------------------------------------------
// LINE ID-token verification (spec §3.1). Never trust client profile fields.
// ---------------------------------------------------------------------------
interface LineIdTokenClaims { sub: string; name?: string; picture?: string; email?: string }

export async function verifyLineIdToken (idToken: string): Promise<LineIdTokenClaims> {
  const cfg = useRuntimeConfig()
  const res = await $fetch<Record<string, any>>('https://api.line.me/oauth2/v2.1/verify', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ id_token: idToken, client_id: cfg.lineChannelId }).toString()
  })
  if (!res.sub) throw createError({ statusCode: 401, statusMessage: 'Invalid ID token' })
  return { sub: res.sub, name: res.name, picture: res.picture, email: res.email }
}

/** Upsert a Profile from verified LINE claims. */
export function upsertProfileFromLine (claims: LineIdTokenClaims): Profile {
  let p = db.profiles.find(x => x.line_user_id === claims.sub)
  if (!p) {
    p = { id: newId(), line_user_id: claims.sub, name: claims.name || 'LINE User', email: claims.email ?? null, picture_url: claims.picture ?? '', phone: null, notify_optout: false }
    db.profiles.push(p)
  } else {
    if (claims.name) p.name = claims.name
    if (claims.picture !== undefined) p.picture_url = claims.picture
    if (claims.email !== undefined) p.email = claims.email
  }
  return p
}

// ---------------------------------------------------------------------------
// Request-scoped auth guards
// ---------------------------------------------------------------------------
export function requireProfile (event: H3Event): Profile {
  const header = getRequestHeader(event, 'authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  const profileId = token && verifySession(token)
  const profile = profileId && findProfile(profileId)
  if (!profile) throw createError({ statusCode: 401, statusMessage: 'Not authenticated' })
  return profile
}

/** Require an active StaffRole; returns the staff role. */
export function requireStaff (event: H3Event) {
  const profile = requireProfile(event)
  const role = isStaff(profile.id)
  if (!role) throw createError({ statusCode: 403, statusMessage: 'Staff only' })
  return { profile, role }
}

/** Require project-admin (not just staff). */
export function requireAdmin (event: H3Event) {
  const ctx = requireStaff(event)
  if (ctx.role.role !== 'admin') throw createError({ statusCode: 403, statusMessage: 'Admin only' })
  return ctx
}

/** Assert the caller (resident) may access an address; staff bypass. */
export function assertAddressAccess (profile: Profile, addressId: string) {
  if (isStaff(profile.id)) return
  const ok = db.relationships.some(r => r.profile_id === profile.id && r.address_id === addressId && r.status === 'active')
  if (!ok) throw createError({ statusCode: 403, statusMessage: 'Not your unit' })
}
