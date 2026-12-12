<template>
  <main class="dashboard-shell">
    <header class="dashboard-header">
      <div>
        <h1>{{ moduleName }}</h1>
        <p>Generated layout preview</p>
      </div>
    </header>

    <section v-if="status === API_STATUS.PENDING" class="state-card">Loading layout…</section>
    <section v-else-if="status === API_STATUS.ERROR" class="state-card state-error">{{ error }}</section>
    <LayoutRenderer v-else-if="layout" :layout="layout" />
    <section v-else-if="status === API_STATUS.SUCCESS" class="state-card">
      No layout is published for this module yet.
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { API_STATUS, type ApiStatus } from '@saas-blueprint/shared'
import LayoutRenderer from '../components/LayoutRenderer.vue'
import { loadLayout, resolveModuleFromHostname, type Layout } from '../runtime/layoutLoader'

const moduleName = resolveModuleFromHostname(window.location.hostname)
const layout = ref<Layout | null>(null)
const status = ref<ApiStatus>(API_STATUS.PENDING)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    layout.value = await loadLayout(moduleName)
    status.value = API_STATUS.SUCCESS
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
    status.value = API_STATUS.ERROR
  }
})
</script>

<style scoped>
.dashboard-shell {
  min-height: 100vh;
}

.dashboard-header {
  padding: 24px 24px 0;
}

.dashboard-header h1 {
  margin: 0;
  font-size: 28px;
}

.dashboard-header p {
  margin: 6px 0 0;
  color: #6b7280;
}

.state-card {
  margin: 24px;
  padding: 24px;
  border-radius: 16px;
  background: white;
  border: 1px solid #e5e7eb;
}

.state-error {
  color: #b91c1c;
}
</style>
