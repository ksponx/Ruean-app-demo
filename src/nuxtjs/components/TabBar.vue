<script setup lang="ts">
const tabs = [
  { to: '/', icon: '🏠', label: 'Feed' },
  { to: '/services', icon: '🛍', label: 'Services' },
  { to: '/vote', icon: '🗳', label: 'Vote' },
  { to: '/report', icon: '📊', label: 'Report' }
]
</script>

<template>
  <nav class="tabbar">
    <NuxtLink
      v-for="t in tabs"
      :key="t.to"
      :to="t.to"
      :aria-label="t.label"
    >
      <span class="ti">{{ t.icon }}</span>
      <small>{{ t.label }}</small>
    </NuxtLink>
  </nav>
</template>
