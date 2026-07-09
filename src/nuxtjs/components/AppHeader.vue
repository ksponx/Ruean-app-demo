<script setup lang="ts">
defineProps<{ name: string }>()
const { profile, logout } = useAuth()

const initials = computed(() =>
  (profile.value?.displayName ?? 'U').trim().charAt(0).toUpperCase()
)
</script>

<template>
  <header class="appbar">
    <div class="ttl"><span class="dot" /> {{ name }}</div>
    <div class="icons">
      <button aria-label="Search">🔍</button>
      <div class="hav" :title="profile?.displayName" @click="logout">
        <img v-if="profile?.pictureUrl" :src="profile.pictureUrl" :alt="profile.displayName">
        <template v-else>{{ initials }}</template>
      </div>
    </div>
  </header>
</template>
