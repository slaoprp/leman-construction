import { h, type Component } from 'vue'
import TableWidget from '../components/TableWidget.vue'
import FormWidget from '../components/FormWidget.vue'
import ChartWidget from '../components/ChartWidget.vue'
import SectionWidget from '../components/SectionWidget.vue'
import FallbackWidget from '../components/FallbackWidget.vue'

const registry = new Map<string, Component>([
  ['table', TableWidget],
  ['form', FormWidget],
  ['chart', ChartWidget],
  ['section', SectionWidget],
  ['kpi-card', SectionWidget],
  ['project-stats', ChartWidget],
  ['pipeline-monitor', TableWidget],
  ['prd-viewer', SectionWidget],
  ['hexagonal-overview', SectionWidget],
])

export function resolveWidget(type: string): Component {
  return registry.get(type) ?? FallbackWidget
}

export function renderWidget(widget: { type: string; props?: Record<string, unknown> }) {
  const component = resolveWidget(widget.type)
  return h(component, widget.props ?? {})
}
