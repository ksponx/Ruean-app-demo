import liff from '@line/liff'

// Initializes the LINE LIFF SDK on app start (client-only).
// If no LIFF ID is configured, the app falls back to local "demo mode".
export default defineNuxtPlugin(async () => {
  const { public: { liffId } } = useRuntimeConfig()
  const auth = useAuth()

  if (!liffId) {
    // No LIFF ID → run with a mock profile so the app works outside LINE.
    auth.enableDemo()
    return { provide: { liff } }
  }

  try {
    await liff.init({ liffId })

    if (!liff.isLoggedIn()) {
      // Not logged in yet — LoginScreen will call auth.login() → liff.login().
      auth.setReady()
    } else {
      const profile = await liff.getProfile()
      auth.setProfile({
        userId: profile.userId,
        displayName: profile.displayName,
        pictureUrl: profile.pictureUrl ?? '',
        inClient: liff.isInClient(),
        os: liff.getOS() ?? 'web'
      })
    }
  } catch (err) {
    console.error('[LIFF] init failed, falling back to demo mode:', err)
    auth.enableDemo()
  }

  return { provide: { liff } }
})
