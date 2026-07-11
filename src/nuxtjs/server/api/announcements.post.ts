import type { Announcement } from '~/types/domain'

// POST /announcements  (staff) → publish + notify all project members
export default defineEventHandler(async (event) => {
  const { profile } = requireStaff(event)
  const body = await readBody(event)
  if (!body?.title || !body?.body) throw createError({ statusCode: 400, statusMessage: 'title and body required' })

  const ann: Announcement = {
    id: newId(),
    project_id: project().id,
    title: String(body.title).trim(),
    body: String(body.body).trim(),
    pinned: !!body.pinned,
    published_at: nowISO(),
    created_by: profile.id
  }
  db.announcements.push(ann)

  // notify every active resident of the project
  const notified = new Set<string>()
  for (const a of db.addresses) {
    for (const p of unitMembers(a.id)) {
      if (notified.has(p.id)) continue
      notified.add(p.id)
      await notifyProfile(p.id, 'announcement.published', `📢 ${ann.title}`, 'announcement', ann.id)
    }
  }
  return ann
})
