export type UsageMetric =
  | 'api_request'
  | 'pdf_generated'
  | 'storage_bytes'
  | 'job_executed'

export interface UsageEvent {
  organizationId: string
  metric: UsageMetric
  value: number
  is_overage?: boolean
  sourceId?: string
  timestamp?: Date
}
