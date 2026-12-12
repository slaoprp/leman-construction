<template>
  <div class="widget-card fallback">
    <div class="widget-title">Unsupported widget</div>
    <code>{{ $attrs }}</code>
  </div>
</template>

<style scoped>
.widget-card { background: white; border: 1px solid #fecaca; border-radius: 16px; padding: 16px; height: 100%; box-sizing: border-box; }
.widget-title { font-weight: 700; margin-bottom: 12px; color: #991b1b; }
code { display: block; white-space: pre-wrap; font-size: 12px; color: #7f1d1d; }
</style>
