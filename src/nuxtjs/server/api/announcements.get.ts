// GET /announcements → published announcements (pinned first, newest first)
export default defineEventHandler((event) => {
  requireProfile(event)
  return db.announcements
    .filter(a => a.published_at)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.published_at || '').localeCompare(a.published_at || ''))
})
