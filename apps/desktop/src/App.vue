<script setup lang="ts">
import { ref } from 'vue'

const message = ref<string>('saas-blueprint — desktop')
</script>

<template>
  <main>
    <h1>{{ message }}</h1>
    <p>Tauri 2 + Vue 3. Lance avec <code>pnpm tauri:dev</code>.</p>
  </main>
</template>

<style scoped>
main {
  font-family: system-ui, sans-serif;
  padding: 2rem;
}
</style>
