<script setup lang="ts">
const { ready, authed, needsOnboarding, isStaff, activeRels, viewMode } = useSession()
const route = useRoute()

watchEffect(() => {
  if (!ready.value || !authed.value) return
  const path = route.path
  if (needsOnboarding.value) { if (path !== '/onboarding') navigateTo('/onboarding'); return }
  // staff-only accounts live in the /staff area
  if (isStaff.value && activeRels.value.length === 0 && !path.startsWith('/staff')) { navigateTo('/staff'); return }
  // residents can't reach staff pages
  if (!isStaff.value && path.startsWith('/staff')) { navigateTo('/'); return }
  // keep the tab bar in sync with where the user actually is
  if (path.startsWith('/staff') && viewMode.value !== 'staff') viewMode.value = 'staff'
  if (!path.startsWith('/staff') && path !== '/onboarding' && viewMode.value !== 'resident' && activeRels.value.length) viewMode.value = 'resident'
})
</script>

<template>
  <div>
    <div v-if="!ready" class="splash">
      <div class="s"><div class="spin" /><div style="font-weight:800;font-size:16px">Ruean</div></div>
    </div>
    <LoginScreen v-else-if="!authed" />
    <NuxtLayout v-else>
      <NuxtPage />
    </NuxtLayout>
    <AppToast />
  </div>
</template>
