<script setup lang="ts">
/**
 * Back-office — coquille d'administration, vide à dessein. Chaque projet y
 * branche ses propres écrans (organisations, utilisateurs, facturation…).
 */
import Eyebrow from './components/ui/Eyebrow.vue'
</script>

<template>
  <main class="shell">
    <Eyebrow>Back-office</Eyebrow>
    <h1>Administration</h1>
    <p>Aucun écran n'est encore branché.</p>
  </main>
</template>

<style scoped>
.shell {
  max-width: 48rem;
  margin: 0 auto;
  padding: var(--space-8) var(--space-4);
  color: var(--ink);
}

h1 {
  margin: var(--space-2) 0;
}

p {
  color: var(--ink-muted);
}
</style>
