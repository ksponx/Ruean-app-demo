<script setup lang="ts">
defineProps<{ open: boolean; title?: string }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <Teleport to="body">
    <div class="scrim" :class="{ show: open }" @click="emit('close')" />
    <div class="sheetmodal" :class="{ show: open }">
      <div class="sheetmodal__head">
        <b class="th">{{ title }}</b>
        <button class="x" @click="emit('close')">✕</button>
      </div>
      <div class="sheetmodal__body">
        <slot />
      </div>
    </div>
  </Teleport>
</template>
