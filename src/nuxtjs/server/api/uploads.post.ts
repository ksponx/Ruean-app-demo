// POST /uploads → presigned upload URL for photos & slips.
// In production this returns a short-lived presigned PUT URL to object storage
// and the final object URL. In demo mode we return a placeholder image URL.
export default defineEventHandler(async (event) => {
  requireProfile(event)
  const body = await readBody(event).catch(() => ({}))
  const kind = body?.kind === 'slip' ? 'Slip' : 'Photo'
  return {
    // demo: no real storage — hand back a placeholder the client can display
    url: `https://placehold.co/400x600?text=${kind}`,
    upload_url: null,
    expires_at: new Date(Date.now() + 5 * 60_000).toISOString()
  }
})
