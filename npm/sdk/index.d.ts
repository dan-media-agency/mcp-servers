export declare const PRODUCTION_URL: string;
export declare const SANDBOX_URL: string;
export declare const SITE_URL: string;
export declare const VERSION: string;

export interface DanMediaOptions {
  /** Use the sandbox test environment: inquiries are validated but never sent. */
  sandbox?: boolean;
  /** Override the API base URL. */
  baseUrl?: string;
  /** Optional OAuth bearer token (raises the rate limit from 120 to 600 requests a minute). */
  accessToken?: string;
  /** Custom fetch implementation. */
  fetch?: typeof fetch;
  userAgent?: string;
}

export interface Page<T> {
  next_cursor?: string | null;
  [key: string]: unknown;
}

export interface Inquiry {
  name: string;
  phone: string;
  email: string;
  store_url?: string;
  platform?: string;
  message?: string;
}

export interface InquiryOptions {
  /** Validate and return the exact submission without sending anything. */
  dryRun?: boolean;
  /** Makes retries safe; generated automatically if omitted. */
  idempotencyKey?: string;
  /** Return a job ({ id, status, status_url }) to poll with getJob(). */
  async?: boolean;
}

export interface Job {
  id: string;
  operation: string;
  environment: 'production' | 'sandbox';
  status: 'pending' | 'succeeded' | 'failed';
  created_at: string;
  updated_at: string;
  result: unknown;
  http_status: number | null;
  status_url?: string;
}

export declare class DanMediaError extends Error {
  status?: number;
  code?: string;
  body?: unknown;
  /** Seconds to wait before retrying (on 429). */
  retryAfter?: number;
}

export declare class DanMedia {
  constructor(options?: DanMediaOptions);
  readonly sandbox: boolean;
  readonly baseUrl: string;
  accessToken: string | null;

  index(): Promise<any>;
  listServices(opts?: { limit?: number; cursor?: string }): Promise<Page<any> & { services: any[] }>;
  getPricing(opts?: { service?: 'store_build' | 'migration' }): Promise<any>;
  getCaseStudies(opts?: { limit?: number; cursor?: string }): Promise<Page<any> & { stores: any[] }>;
  search(q: string, opts?: { limit?: number; cursor?: string }): Promise<Page<any> & { results: any[] }>;
  searchDocs(q: string, opts?: { limit?: number; cursor?: string }): Promise<Page<any> & { results: any[] }>;
  getPage(path: string): Promise<any>;
  paginate(
    method: 'listServices' | 'getCaseStudies' | 'search' | 'searchDocs',
    ...args: any[]
  ): AsyncGenerator<any, void, unknown>;
  submitInquiry(inquiry: Inquiry, options?: InquiryOptions): Promise<any>;
  getJob(jobId: string): Promise<Job>;
  waitForJob(jobId: string, opts?: { intervalMs?: number; timeoutMs?: number }): Promise<Job>;
  ask(query: string, opts?: { prev?: string }): Promise<{ results: any[]; [key: string]: unknown }>;
  authorize(opts?: { clientName?: string; clientId?: string; clientSecret?: string }): Promise<{
    client_id: string;
    client_secret: string;
    access_token: string;
    expires_in: number;
  }>;
}

export default DanMedia;
