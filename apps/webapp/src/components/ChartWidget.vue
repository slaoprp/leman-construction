<template>
  <div class="widget-card">
    <div class="widget-title">{{ title || 'Chart Widget' }}</div>
    <div class="bars">
      <div class="bar" style="height: 35%"></div>
      <div class="bar" style="height: 65%"></div>
      <div class="bar" style="height: 50%"></div>
      <div class="bar" style="height: 85%"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<style scoped>
.widget-card { background: white; border: 1px solid #e5e7eb; border-radius: 16px; padding: 16px; height: 100%; box-sizing: border-box; }
.widget-title { font-weight: 700; margin-bottom: 12px; }
.bars { height: calc(100% - 36px); display: flex; align-items: end; gap: 12px; }
.bar { flex: 1; border-radius: 12px 12px 4px 4px; background: linear-gradient(180deg, #22c55e, #0f766e); }
</style>
