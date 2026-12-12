export interface PlanDefinition {
  name: string

  rateLimit?: {
    requestsPerMinute?: number
    pdfPerMinute?: number
    maxActiveJobs?: number
  }

  storage?: {
    maxGB?: number
  }

  users?: {
    maxUsers?: number
  }

  modules?: string[]

  worker?: {
    priority?: number
  }

  backup?: {
    frequency?: 'daily' | 'twice-daily' | 'hourly'
  }

  sla?: {
    supportLevel?: 'standard' | 'priority'
  }

  metering?: {
    api_request?: { included: number }
    pdf_generated?: { included: number }
    job_executed?: { included: number }
    overagePrice?: number
  }
}
