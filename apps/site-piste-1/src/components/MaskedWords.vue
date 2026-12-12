<script setup lang="ts">
withDefaults(defineProps<{ text: string; start?: number; step?: number }>(), { start: 0, step: 0.07 })
</script>

<template>
  <template v-for="(word, index) in text.split(' ')" :key="index">
    <span class="w"><span :style="{ '--d': `${(start + index * step).toFixed(2)}s` }">{{ word }}</span></span>{{ ' ' }}
  </template>
</template>
