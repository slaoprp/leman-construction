export enum QueueName {
  REPORTS = 'reports',
  AI_TASKS = 'ai_tasks'
}

export interface JobData {
  organizationId: string;
  userId: string;
  type: string;
  payload: any;
}

export interface ReportJobData extends JobData {
  type: 'generate_report';
  payload: {
    format: 'pdf' | 'csv';
    filters: Record<string, any>;
  };
}

export interface TenantDbConfig {
  provider: 'neon' | 'rds' | 'custom' | string;
  host: string;
  port: number;
  database: string;
  user: string;
  ssl: boolean | object;
  region?: string;
  cluster?: string;
}

export interface TenantConfig {
  id: string;
  slug: string;
  db: TenantDbConfig;
}

export { renderFailureMessage, reportRenderFailure } from './render-failure.js'
export type { RenderFailureLog } from './render-failure.js'
export { API_STATUS } from './api-status.js'
export type { ApiStatus } from './api-status.js'
