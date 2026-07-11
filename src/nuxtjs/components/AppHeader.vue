<script setup lang="ts">
const s = useSession()
const { profile, viewMode, canToggleView, activeUnit, isStaff } = s

const isStaffView = computed(() => viewMode.value === 'staff')
const title = computed(() => isStaffView.value ? 'นิติบุคคล' : (activeUnit.value?.unit_label || 'Ruean'))
const sub = computed(() => isStaffView.value ? 'Ruean Residence Ratchada' : 'Ruean Residence')
const initial = computed(() => (profile.value?.name || 'U').trim().charAt(0).toUpperCase())

function setView (v: 'resident' | 'staff') {
  viewMode.value = v
  navigateTo(v === 'staff' ? '/staff' : '/')
}
</script>

<template>
  <header class="appbar" :class="{ staff: isStaffView }">
    <div class="brand">
      <div class="logo">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" :stroke="isStaffView ? '#fff' : '#166953'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" />
        </svg>
      </div>
      <div class="grow">
        <div class="ttl th">{{ title }}</div>
        <div class="sub">{{ sub }}</div>
      </div>
    </div>

    <div class="right">
      <div v-if="canToggleView" class="toggle">
        <button :class="{ on: !isStaffView }" @click="setView('resident')">ผู้พักอาศัย</button>
        <button :class="{ on: isStaffView }" @click="setView('staff')">นิติฯ</button>
      </div>
      <button class="hav" :style="isStaffView ? 'background:var(--staff)' : ''" @click="navigateTo(isStaffView ? '/staff' : '/profile')">
        <img v-if="profile?.picture_url" :src="profile.picture_url" :alt="profile.name">
        <template v-else>{{ initial }}</template>
      </button>
    </div>
  </header>
</template>
