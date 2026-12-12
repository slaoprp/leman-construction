<template>
  <div class="layout-renderer" :style="layoutStyle">
    <div
      v-for="widget in layout.widgets"
      :key="widget.id"
      class="layout-item"
      :style="widgetStyle(widget)"
    >
      <component :is="resolveWidget(widget.type)" v-bind="widget.props ?? {}" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Layout, WidgetInstance } from '../runtime/layoutLoader'
import { resolveWidget } from '../runtime/widgetRenderer'

const props = defineProps<{ layout: Layout }>()

const layoutStyle = computed(() => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${props.layout.columns ?? 12}, minmax(0, 1fr))`,
  gap: `${props.layout.gap ?? 16}px`,
  padding: '24px',
  alignItems: 'start',
}))

function widgetStyle(widget: WidgetInstance) {
  return {
    gridColumn: `${widget.position.x + 1} / span ${widget.position.w}`,
    gridRow: `${widget.position.y + 1} / span ${widget.position.h}`,
    minHeight: `${Math.max(120, widget.position.h * 72)}px`,
  }
}
</script>

<style scoped>
.layout-renderer {
  min-height: 100vh;
  box-sizing: border-box;
}

.layout-item {
  min-width: 0;
}
</style>
