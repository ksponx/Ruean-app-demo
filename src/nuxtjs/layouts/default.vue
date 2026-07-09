<script setup lang="ts">
const { info } = useCommunity()
</script>

<template>
  <div class="shell">
    <AppHeader :name="info.name" />
    <main class="scrollbody">
      <slot />
    </main>
    <TabBar />
  </div>
</template>
