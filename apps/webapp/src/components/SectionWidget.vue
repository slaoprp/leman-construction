<template>
  <div class="widget-card">
    <div class="widget-title">{{ title || 'Section Widget' }}</div>
    <p>{{ content || 'Generated content section' }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title?: string; content?: string }>()
</script>

<style scoped>
.widget-card { background: white; border: 1px solid #e5e7eb; border-radius: 16px; padding: 16px; height: 100%; box-sizing: border-box; }
.widget-title { font-weight: 700; margin-bottom: 12px; }
p { color: #4b5563; line-height: 1.5; }
</style>
