<script setup lang="ts">
defineProps<{ duration?: string; trackStyle?: string }>()
</script>

<template>
  <div class="mq" :style="duration ? { '--mq': duration } : undefined">
    <div class="mq-t" :style="trackStyle"><slot /></div>
    <div class="mq-t" :style="trackStyle" aria-hidden="true"><slot /></div>
  </div>
</template>
