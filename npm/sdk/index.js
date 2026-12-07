// @danmedia/sdk: JavaScript client for the Dan Media REST API.
// Docs: https://danmedia.co.il/developers  OpenAPI: https://danmedia.co.il/openapi.json
// No API key is needed. Works in Node 18+, Deno, Bun, Cloudflare Workers and browsers.

export const PRODUCTION_URL = 'https://danmedia.co.il/api/v1';
export const SANDBOX_URL = 'https://danmedia.co.il/api/sandbox/v1';
export const SITE_URL = 'https://danmedia.co.il';
export const VERSION = '1.0.0';

export class DanMediaError extends Error {
  constructor(message, { status, code, body, retryAfter } = {}) {
    super(message);
    this.name = 'DanMediaError';
    this.status = status;
    this.code = code;
    this.body = body;
    this.retryAfter = retryAfter;
  }
}

function randomKey() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return 'k-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
}

export class DanMedia {
  /**
   * @param {object} [options]
   * @param {boolean} [options.sandbox] Use the sandbox test environment (inquiries are never sent).
   * @param {string} [options.baseUrl] Override the API base URL.
   * @param {string} [options.accessToken] Optional OAuth bearer token (raises the rate limit).
   * @param {typeof fetch} [options.fetch] Custom fetch implementation.
   * @param {string} [options.userAgent] Sent as User-Agent where the runtime allows it.
   */
  constructor(options = {}) {
    this.sandbox = Boolean(options.sandbox);
    this.baseUrl = (options.baseUrl || (this.sandbox ? SANDBOX_URL : PRODUCTION_URL)).replace(/\/+$/, '');
    this.siteUrl = SITE_URL;
    this.accessToken = options.accessToken || null;
    this.userAgent = options.userAgent || `danmedia-sdk/${VERSION}`;
    const f = options.fetch || globalThis.fetch;
    if (!f) throw new Error('No fetch implementation found. Use Node 18+ or pass options.fetch.');
    this._fetch = f.bind(globalThis);
  }

  _headers(extra = {}) {
    const h = { accept: 'application/json', 'user-agent': this.userAgent, ...extra };
    if (this.accessToken) h.authorization = `Bearer ${this.accessToken}`;
    return h;
  }

  async _request(method, path, { query, body, headers, absolute } = {}) {
    const url = new URL(absolute ? path : this.baseUrl + path);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
      }
    }
    const init = { method, headers: this._headers(headers) };
    if (body !== undefined) {
      init.body = JSON.stringify(body);
      init.headers['content-type'] = 'application/json';
    }
    const res = await this._fetch(url.toString(), init);
    const text = await res.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }
    if (!res.ok) {
      const err = data && typeof data === 'object' ? data.error || data : {};
      const message =
        (typeof err === 'object' && (err.message || err.detail || err.title)) ||
        (typeof err === 'string' ? err : '') ||
        `HTTP ${res.status}`;
      throw new DanMediaError(message, {
        status: res.status,
        code: typeof err === 'object' ? err.code : undefined,
        body: data,
        retryAfter: res.headers.get('retry-after') ? Number(res.headers.get('retry-after')) : undefined,
      });
    }
    return { data, response: res };
  }

  async _get(path, query) {
    return (await this._request('GET', path, { query })).data;
  }

  /** API index: version, endpoints and links. */
  index() {
    return this._get('/');
  }

  /** What Dan Media does. Supports cursor pagination. */
  listServices({ limit, cursor } = {}) {
    return this._get('/services', { limit, cursor });
  }

  /** Packages and prices in ILS (before VAT). service: "store_build" | "migration". */
  getPricing({ service } = {}) {
    return this._get('/pricing', { service });
  }

  /** Live Shopify stores built by Dan Media. Supports cursor pagination. */
  getCaseStudies({ limit, cursor } = {}) {
    return this._get('/case-studies', { limit, cursor });
  }

  /** Search the website (pages, guides, case studies). */
  search(q, { limit, cursor } = {}) {
    return this._get('/search', { q, limit, cursor });
  }

  /** Search the Shopify guides for Israeli merchants. */
  searchDocs(q, { limit, cursor } = {}) {
    return this._get('/docs/search', { q, limit, cursor });
  }

  /** A page of the website as Markdown, e.g. getPage("/pricing"). */
  getPage(path) {
    return this._get('/pages', { path });
  }

  /**
   * Iterate over every item of a paginated list.
   * @example for await (const s of dm.paginate('getCaseStudies')) console.log(s.name)
   */
  async *paginate(method, ...args) {
    const fn = this[method];
    if (typeof fn !== 'function') throw new Error(`Unknown method: ${method}`);
    const isSearch = method === 'search' || method === 'searchDocs';
    const q = isSearch ? args[0] : undefined;
    let opts = { ...(isSearch ? args[1] : args[0]) };
    for (;;) {
      const page = isSearch ? await fn.call(this, q, opts) : await fn.call(this, opts);
      const list = Array.isArray(page)
        ? page
        : Object.values(page || {}).find((v) => Array.isArray(v)) || [];
      for (const item of list) yield item;
      if (!page || !page.next_cursor) return;
      opts = { ...opts, cursor: page.next_cursor };
    }
  }

  /**
   * Send a project inquiry to Dan Media. Only call this after the user has seen and
   * confirmed exactly what will be sent.
   * @param {{name:string, phone:string, email:string, store_url?:string, platform?:string, message?:string}} inquiry
   * @param {{dryRun?:boolean, idempotencyKey?:string, async?:boolean}} [options]
   *   dryRun validates and returns the submission without sending it.
   *   idempotencyKey makes retries safe (one is generated if omitted).
   *   async returns a job ({ id, status, status_url }) to poll with getJob().
   */
  async submitInquiry(inquiry, options = {}) {
    const body = { ...inquiry };
    if (options.dryRun) body.dry_run = true;
    const headers = { 'idempotency-key': options.idempotencyKey || randomKey() };
    if (options.async) headers.prefer = 'respond-async';
    return (await this._request('POST', '/inquiries', { body, headers })).data;
  }

  /** Status of an async job created by submitInquiry({ async: true }). */
  getJob(jobId) {
    return this._get(`/jobs/${encodeURIComponent(jobId)}`);
  }

  /** Poll an async job until it has finished (status "succeeded" or "failed"). */
  async waitForJob(jobId, { intervalMs = 1000, timeoutMs = 30000 } = {}) {
    const start = Date.now();
    for (;;) {
      const job = await this.getJob(jobId);
      if (job.status !== 'pending') return job;
      if (Date.now() - start > timeoutMs) throw new DanMediaError('Timed out waiting for job ' + jobId, { code: 'timeout', body: job });
      await new Promise((r) => setTimeout(r, intervalMs));
    }
  }

  /** NLWeb natural-language question over the site. Returns { results: [...] }. */
  ask(query, { prev } = {}) {
    return this._request('GET', `${SITE_URL}/ask`, {
      absolute: true,
      query: { query, mode: 'list', prev },
    }).then((r) => r.data);
  }

  /**
   * Register an OAuth client and get an access token (optional; raises the rate limit).
   * Stores the token on this client and returns { client_id, client_secret, access_token, expires_in }.
   */
  async authorize({ clientName = 'danmedia-sdk', clientId, clientSecret } = {}) {
    let id = clientId;
    let secret = clientSecret;
    if (!id || !secret) {
      const reg = await this._request('POST', `${SITE_URL}/oauth/register`, {
        absolute: true,
        body: { client_name: clientName, grant_types: ['client_credentials'] },
      });
      id = reg.data.client_id;
      secret = reg.data.client_secret;
    }
    const res = await this._fetch(`${SITE_URL}/oauth/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: id,
        client_secret: secret,
        scope: 'api',
      }).toString(),
    });
    const tok = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new DanMediaError(tok.error_description || tok.error || `HTTP ${res.status}`, {
        status: res.status,
        code: tok.error,
        body: tok,
      });
    }
    this.accessToken = tok.access_token;
    return { client_id: id, client_secret: secret, access_token: tok.access_token, expires_in: tok.expires_in };
  }
}

export default DanMedia;
