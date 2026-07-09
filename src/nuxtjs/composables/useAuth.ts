import liff from '@line/liff'

export interface LineProfile {
  userId: string
  displayName: string
  pictureUrl: string
  inClient: boolean
  os: string
}

/**
 * Auth state backed by the LINE LIFF SDK.
 * In "demo mode" (no LIFF ID) it hands out a mock profile so the app
 * is fully usable while developing outside the LINE app.
 */
export const useAuth = () => {
  const profile = useState<LineProfile | null>('auth.profile', () => null)
  const ready = useState<boolean>('auth.ready', () => false)
  const demo = useState<boolean>('auth.demo', () => false)

  const isLoggedIn = computed(() => !!profile.value)

  const setReady = () => { ready.value = true }

  const setProfile = (p: LineProfile) => {
    profile.value = p
    ready.value = true
  }

  const enableDemo = () => {
    demo.value = true
    ready.value = true
  }

  const login = () => {
    if (demo.value) {
      // Mock LINE sign-in for local development.
      setProfile({
        userId: 'Udemo00000000000000000000000000',
        displayName: 'Khun Ploy',
        pictureUrl: '',
        inClient: false,
        os: 'web'
      })
      return
    }
    if (!liff.isLoggedIn()) {
      liff.login({ redirectUri: window.location.href })
    }
  }

  const logout = () => {
    if (!demo.value && liff.isLoggedIn()) {
      liff.logout()
    }
    profile.value = null
    if (import.meta.client) window.location.reload()
  }

  return { profile, ready, demo, isLoggedIn, setReady, setProfile, enableDemo, login, logout }
}
