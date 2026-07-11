<script setup lang="ts">
const { viewMode } = useSession()

const residentTabs = [
  { to: '/', icon: '🏠', label: 'หน้าแรก' },
  { to: '/maintenance', icon: '🔧', label: 'แจ้งซ่อม' },
  { to: '/parcels', icon: '📦', label: 'พัสดุ' },
  { to: '/billing', icon: '💳', label: 'ชำระเงิน' },
  { to: '/profile', icon: '👤', label: 'โปรไฟล์' }
]
const staffTabs = [
  { to: '/staff', icon: '🗂', label: 'หน้าหลัก' },
  { to: '/staff/approvals', icon: '✅', label: 'อนุมัติ' },
  { to: '/staff/parcels', icon: '📦', label: 'พัสดุ' },
  { to: '/staff/billing', icon: '💳', label: 'บิล' },
  { to: '/staff/tickets', icon: '🔧', label: 'งานซ่อม' }
]
const tabs = computed(() => viewMode.value === 'staff' ? staffTabs : residentTabs)
</script>

<template>
  <nav class="tabbar" :class="{ staff: viewMode === 'staff' }">
    <NuxtLink v-for="t in tabs" :key="t.to" :to="t.to">
      <span class="ti">{{ t.icon }}</span>
      <small class="th">{{ t.label }}</small>
    </NuxtLink>
  </nav>
</template>
