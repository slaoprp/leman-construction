<template>
  <div class="widget-card">
    <div class="widget-title">{{ title || 'Form Widget' }}</div>
    <div class="field"><label>Name</label><input placeholder="Jane Doe" /></div>
    <div class="field"><label>Email</label><input placeholder="jane@company.com" /></div>
    <button>Submit</button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<style scoped>
.widget-card { background: white; border: 1px solid #e5e7eb; border-radius: 16px; padding: 16px; height: 100%; box-sizing: border-box; }
.widget-title { font-weight: 700; margin-bottom: 12px; }
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
label { font-size: 13px; color: #6b7280; }
input { border: 1px solid #d1d5db; border-radius: 10px; padding: 10px 12px; }
button { border: 0; border-radius: 10px; padding: 10px 14px; background: #111827; color: white; }
</style>
