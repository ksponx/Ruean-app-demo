<script setup lang="ts">
const { ready, isLoggedIn } = useAuth()
</script>

<template>
  <div>
    <!-- Waiting for LIFF init -->
    <div v-if="!ready" class="splash">
      <div class="s">
        <div class="spin" />
        <div style="font-weight:800;font-size:16px">Ruean</div>
      </div>
    </div>

    <!-- Not signed in -->
    <LoginScreen v-else-if="!isLoggedIn" />

    <!-- Signed in → main app -->
    <NuxtLayout v-else>
      <NuxtPage />
    </NuxtLayout>

    <AppToast />
  </div>
</template>
