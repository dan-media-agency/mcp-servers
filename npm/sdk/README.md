# @danmedia/sdk

JavaScript and TypeScript client for the [Dan Media](https://danmedia.co.il) REST API. Dan Media (דן מדיה) is a Shopify agency in Tel Aviv, Israel.

No API key or sign-up is needed. It has no dependencies and runs on Node 18+, Deno, Bun, Cloudflare Workers and browsers.

```bash
npm install @danmedia/sdk
```

## Quick start

```js
import { DanMedia } from '@danmedia/sdk';

const dm = new DanMedia();                    // production
// const dm = new DanMedia({ sandbox: true }); // test environment: inquiries are never sent

const { services } = await dm.listServices();
const pricing = await dm.getPricing({ service: 'migration' }); // prices in ILS, before VAT
const { results } = await dm.searchDocs('SEO during migration');
const page = await dm.getPage('/pricing');      // a page as Markdown
const answer = await dm.ask('How much does a Shopify store cost?'); // NLWeb

for await (const store of dm.paginate('getCaseStudies')) {
  console.log(store.name, store.url);
}
```

## Project inquiries

Only send an inquiry after the user has seen and confirmed exactly what will be sent.

```js
// Validate without sending anything
await dm.submitInquiry(
  { name: 'Test User', phone: '050-123-4567', email: 'test@example.com' },
  { dryRun: true }
);

// Real inquiry (safe to retry: an Idempotency-Key is sent automatically)
await dm.submitInquiry({ name, phone, email, store_url, platform, message });

// Async: returns a job to poll
const job = await dm.submitInquiry(inquiry, { async: true });
const done = await dm.waitForJob(job.id); // or poll dm.getJob(job.id)
```

## Errors and limits

Failed requests throw `DanMediaError` with `status`, `code`, `body` and, on `429`, `retryAfter` in seconds. The anonymous limit is 120 requests a minute. Optional OAuth raises it to 600:

```js
await dm.authorize({ clientName: 'my-app' }); // registers a client and stores a 1-hour token
```

## Links

- Developer docs: https://danmedia.co.il/developers
- OpenAPI 3.1: https://danmedia.co.il/openapi.json
- MCP server: https://danmedia.co.il/mcp
- CLI: [`@danmedia/cli`](https://www.npmjs.com/package/@danmedia/cli)
- Source: https://github.com/dan-media-agency/mcp-servers

License: MIT
