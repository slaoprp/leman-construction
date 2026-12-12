<script setup lang="ts">
defineProps<{ question: string; answer: string; isOpen?: boolean }>()
</script>

<template>
  <div :class="['acc-i', { open: isOpen }]">
    <button class="acc-q" type="button" :aria-expanded="isOpen ? 'true' : 'false'">
      <span><slot />{{ question }}</span>
      <span class="pm" aria-hidden="true">+</span>
    </button>
    <div class="acc-a">
      <div><p>{{ answer }}</p></div>
    </div>
  </div>
</template>
