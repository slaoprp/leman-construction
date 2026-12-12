<template>
  <div class="widget-card">
    <div class="widget-title">{{ title || 'Table Widget' }}</div>
    <table>
      <thead>
        <tr><th>Name</th><th>Status</th></tr>
      </thead>
      <tbody>
        <tr><td>Row 1</td><td>Ready</td></tr>
        <tr><td>Row 2</td><td>In progress</td></tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<style scoped>
.widget-card { background: white; border: 1px solid #e5e7eb; border-radius: 16px; padding: 16px; height: 100%; box-sizing: border-box; }
.widget-title { font-weight: 700; margin-bottom: 12px; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
</style>
