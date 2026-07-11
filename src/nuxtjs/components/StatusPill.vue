<script setup lang="ts">
defineProps<{ meta: { label: string; cls: string } }>()
</script>

<template>
  <span class="pill th" :class="meta.cls">{{ meta.label }}</span>
</template>
