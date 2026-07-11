<script setup lang="ts">
const { message, visible } = useToast()
</script>

<template>
  <div class="toast th" :class="{ show: visible }">{{ message }}</div>
</template>
