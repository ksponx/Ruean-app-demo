import liff from '@line/liff'

// Boot: init LIFF, log in via LINE if configured, otherwise restore a saved
// session (demo mode shows the persona picker).
export default defineNuxtPlugin(async () => {
  const { public: { liffId } } = useRuntimeConfig()
  const session = useSession()

  if (liffId) {
    session.demo.value = false
    try {
      await liff.init({ liffId })
      if (liff.isLoggedIn()) {
        const idToken = liff.getIDToken()
        if (idToken) await session.loginLine(idToken)
      }
    } catch (err) {
      console.error('[LIFF] init failed:', err)
    }
  }

  await session.restore()
  return { provide: { liff } }
})
