<script setup lang="ts">
// Petite étiquette mono uppercase letter-spacing — signature "éditeur de contenu".
// Pas spécifique à Astuce : c'est juste une convention typographique sobre.
</script>

<template>
  <span class="eyebrow"><slot /></span>
</template>

<style scoped>
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-muted);
  font-weight: 500;
}
</style>
