import { db, findProfile, unitMembers, newId, nowISO } from './store'

// ---------------------------------------------------------------------------
// LINE Messaging API push (spec §7). In demo mode we log instead of calling
// LINE, and every send is recorded in the notification log for auditability.
// ---------------------------------------------------------------------------
async function pushToLine (lineUserId: string, text: string) {
  const cfg = useRuntimeConfig()
  if (cfg.demoMode === 'true' || !cfg.lineChannelAccessToken) {
    console.log(`[notify:demo] → ${lineUserId}: ${text}`)
    return true
  }
  try {
    await $fetch('https://api.line.me/v2/bot/message/push', {
      method: 'POST',
      headers: { authorization: `Bearer ${cfg.lineChannelAccessToken}`, 'content-type': 'application/json' },
      body: { to: lineUserId, messages: [{ type: 'text', text }] }
    })
    return true
  } catch (e) {
    console.error('[notify] push failed', e)
    return false
  }
}

async function record (profileId: string, kind: string, refType: string, refId: string, ok: boolean) {
  db.notifications.push({ id: newId(), profile_id: profileId, kind, ref_type: refType, ref_id: refId, sent_at: nowISO(), ok })
}

/** Push to a single profile. */
export async function notifyProfile (profileId: string, kind: string, text: string, refType = kind, refId = '') {
  const p = findProfile(profileId)
  if (!p || p.notify_optout) return
  const ok = await pushToLine(p.line_user_id, text)
  await record(profileId, kind, refType, refId, ok)
}

/** Push to all active members of a unit. */
export async function notifyUnit (addressId: string, kind: string, text: string, refId = '') {
  for (const p of unitMembers(addressId)) {
    if (p.notify_optout) continue
    const ok = await pushToLine(p.line_user_id, text)
    await record(p.id, kind, 'address', refId || addressId, ok)
  }
}
