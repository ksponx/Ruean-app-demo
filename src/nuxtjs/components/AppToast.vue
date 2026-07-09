<script setup lang="ts">
const { message, visible } = useToast()
</script>

<template>
  <div class="toast" :class="{ show: visible }">{{ message }}</div>
</template>
