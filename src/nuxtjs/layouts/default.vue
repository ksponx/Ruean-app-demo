<script setup lang="ts">
const { viewMode } = useSession()
</script>

<template>
  <div class="shell">
    <AppHeader />
    <main class="scrollbody">
      <slot />
    </main>
    <BottomNav :key="viewMode" />
  </div>
</template>
