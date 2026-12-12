export interface WidgetPosition {
  x: number
  y: number
  w: number
  h: number
}

export interface WidgetInstance {
  id: string
  type: string
  position: WidgetPosition
  props?: Record<string, unknown>
}

export interface Layout {
  id: string
  layout: 'grid' | 'flex'
  columns?: number
  gap?: number
  widgets: WidgetInstance[]
}

export async function loadLayout(moduleName: string): Promise<Layout> {
  const response = await fetch(`/modules/generated/${moduleName}/layout.json`, {
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`Layout not found for module "${moduleName}" (HTTP ${response.status})`)
  }

  return response.json() as Promise<Layout>
}

export function resolveModuleFromHostname(hostname: string): string {
  const first = hostname.split('.')[0]
  return first && first !== 'localhost' ? first : 'demo'
}
