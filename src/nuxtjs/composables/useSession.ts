import type { MePayload, SessionRelationship, SessionStaffRole, Profile } from '~/types/domain'

// Client session: holds the backend JWT + /me payload, and the active unit / view mode.
export const useSession = () => {
  const token = useState<string>('sess.token', () => '')
  const profile = useState<Profile | null>('sess.profile', () => null)
  const relationships = useState<SessionRelationship[]>('sess.rels', () => [])
  const staffRoles = useState<SessionStaffRole[]>('sess.staff', () => [])
  const ready = useState<boolean>('sess.ready', () => false)
  const demo = useState<boolean>('sess.demo', () => true)
  const activeUnitId = useState<string>('sess.unit', () => '')
  const viewMode = useState<'resident' | 'staff'>('sess.view', () => 'resident')

  const authed = computed(() => !!profile.value)
  const isStaff = computed(() => staffRoles.value.length > 0)
  const activeRels = computed(() => relationships.value.filter(r => r.status === 'active'))
  const pendingRel = computed(() => relationships.value.find(r => r.status === 'pending') || null)
  const needsOnboarding = computed(() => authed.value && !isStaff.value && activeRels.value.length === 0)
  const canToggleView = computed(() => isStaff.value && activeRels.value.length > 0)
  const activeUnit = computed(() =>
    activeRels.value.find(r => r.address_id === activeUnitId.value) || activeRels.value[0] || null)

  const api = <T = any>(url: string, opts: any = {}): Promise<T> =>
    $fetch<T>(url, { ...opts, headers: { ...(opts.headers || {}), Authorization: `Bearer ${token.value}` } })

  function applyMe (data: MePayload) {
    profile.value = data.profile
    relationships.value = data.relationships
    staffRoles.value = data.staff_roles
    const firstActive = data.relationships.find(r => r.status === 'active')
    if (firstActive && !relationships.value.some(r => r.address_id === activeUnitId.value && r.status === 'active')) {
      activeUnitId.value = firstActive.address_id
    }
    viewMode.value = (data.staff_roles.length && activeRels.value.length === 0) ? 'staff' : 'resident'
  }

  function persist () { if (import.meta.client && token.value) localStorage.setItem('ruean_jwt', token.value) }

  async function loginDemo (payload: { demoProfileId?: string; demoNew?: boolean; name?: string }) {
    const res = await $fetch<MePayload & { jwt: string }>('/api/auth/line', { method: 'POST', body: payload })
    token.value = res.jwt; persist(); applyMe(res)
  }
  async function loginLine (idToken: string) {
    const res = await $fetch<MePayload & { jwt: string }>('/api/auth/line', { method: 'POST', body: { id_token: idToken } })
    token.value = res.jwt; persist(); applyMe(res)
  }
  async function refresh () { applyMe(await api<MePayload>('/api/me')) }

  function logout () {
    token.value = ''; profile.value = null; relationships.value = []; staffRoles.value = []
    if (import.meta.client) localStorage.removeItem('ruean_jwt')
  }

  async function restore () {
    if (!authed.value && import.meta.client) {
      const t = localStorage.getItem('ruean_jwt')
      if (t) { token.value = t; try { await refresh() } catch { logout() } }
    }
    ready.value = true
  }

  return {
    token, profile, relationships, staffRoles, ready, demo, activeUnitId, viewMode,
    authed, isStaff, activeRels, pendingRel, needsOnboarding, canToggleView, activeUnit,
    api, applyMe, loginDemo, loginLine, refresh, logout, restore
  }
}
