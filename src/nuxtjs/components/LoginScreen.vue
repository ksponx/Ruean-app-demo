<script setup lang="ts">
const { login, demo } = useAuth()
</script>

<template>
  <div class="login">
    <div class="deco" />
    <div class="hero">
      <div class="biglogo">
        <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" />
        </svg>
      </div>
      <h2>Ruean</h2>
      <p class="th">บ้านเดียวกัน เชื่อมถึงกัน — your community in your pocket.</p>
    </div>

    <div class="sheet">
      <h3>Welcome home</h3>
      <p class="sub">
        Sign in with LINE to enter your community.
        <template v-if="demo"><br><span style="color:var(--accent);font-weight:700">Demo mode</span> — no LIFF ID configured.</template>
      </p>
      <button class="btn line" @click="login">
        <span>🟢</span> {{ demo ? 'Continue (demo)' : 'Log in with LINE' }}
      </button>
      <p class="note">By continuing you agree to Ruean's terms & PDPA privacy policy.</p>
    </div>
  </div>
</template>
