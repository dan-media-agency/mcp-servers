# Dan Media MCP servers

Public, remote [Model Context Protocol](https://modelcontextprotocol.io) servers for **[Dan Media](https://danmedia.co.il)**, a Shopify agency in Israel (store builds, migrations, B2B, Checkout Extensions and AI-agent readiness).

Free and open: no API key, no sign-up, no OAuth needed. Transport: Streamable HTTP (stateless JSON-RPC 2.0).

| Server | Endpoint | What it does |
|---|---|---|
| Product | `https://danmedia.co.il/mcp` | Services, prices, case studies, site search, project inquiries |
| Docs | `https://danmedia.co.il/mcp/docs` | Search and read the site's Shopify guides as Markdown |
| Sandbox | `https://danmedia.co.il/mcp/sandbox` | Same tools as the product server; `submit_project_inquiry` never sends anything |

Developer page: https://danmedia.co.il/developers

## REST API

The same data and actions as a plain JSON REST API, free and without an API key. OpenAPI 3.1: https://danmedia.co.il/openapi.json (a copy is in [`openapi.json`](openapi.json)).

- Production: `https://danmedia.co.il/api/v1` (`GET /services`, `GET /pricing`, `GET /case-studies`, `GET /search?q=`, `GET /docs/search?q=`, `GET /pages?path=`, `POST /inquiries`)
- Sandbox: `https://danmedia.co.il/api/sandbox/v1` (same endpoints; `POST /inquiries` never sends anything)

```bash
curl -s 'https://danmedia.co.il/api/v1/pricing?service=migration'
```

Conventions: rate limit 120 requests/60 s per client (`RateLimit-Policy`, `429` + `Retry-After`), `Idempotency-Key` on `POST /inquiries`, `Prefer: respond-async` for async jobs (`GET /jobs/{id}`), cursor pagination (`limit`, `cursor`, `next_cursor`), no authentication ([RFC 9728 metadata](https://danmedia.co.il/.well-known/oauth-protected-resource)), and a [deprecation policy](https://danmedia.co.il/developers#lifecycle).

## More for agents

- A2A agent: `https://danmedia.co.il/a2a` (JSON-RPC, streaming, tasks); agent card at https://danmedia.co.il/.well-known/agent-card.json (copy in [`a2a/`](a2a))
- Agent Skills: [`skills/`](skills), also at https://danmedia.co.il/.well-known/skills/index.json
- How to work with Dan Media as an agent: [`AGENTS.md`](AGENTS.md)
- Optional OAuth 2.0 client credentials for a higher rate limit: https://danmedia.co.il/.well-known/oauth-authorization-server

- NLWeb: `https://danmedia.co.il/ask?query=...` (schema.org results as JSON, or Server-Sent Events with `streaming=true`)
- Every page as Markdown: add `.md` (for example https://danmedia.co.il/pricing.md) or send `Accept: text/markdown`

Official MCP Registry: [`il.co.danmedia/mcp`](https://registry.modelcontextprotocol.io/v0/servers?search=il.co.danmedia) and `il.co.danmedia/docs`.

## Tools

**Product server (`/mcp`)**

- `search_site`: search danmedia.co.il pages and blog posts
- `get_pricing`: published starting prices (ILS, before VAT)
- `list_services`: the agency's services
- `get_case_studies`: client projects and results
- `submit_project_inquiry`: send a project inquiry to the agency (supports `dry_run: true` for testing without sending anything)

**Docs server (`/mcp/docs`)**

- `search_docs`: search the guides (Hebrew and English queries)
- `get_page`: fetch any page of the site as clean Markdown

Resources: `llms.txt` and `llms-full.txt`.

## Connect

Claude Code:

```bash
claude mcp add --transport http danmedia https://danmedia.co.il/mcp
claude mcp add --transport http danmedia-docs https://danmedia.co.il/mcp/docs
```

Any MCP client (JSON config):

```json
{
  "mcpServers": {
    "danmedia": { "type": "http", "url": "https://danmedia.co.il/mcp" },
    "danmedia-docs": { "type": "http", "url": "https://danmedia.co.il/mcp/docs" }
  }
}
```

## npm packages

| Package | What it is | Source |
| --- | --- | --- |
| [`@danmedia/sdk`](https://www.npmjs.com/package/@danmedia/sdk) | JavaScript/TypeScript client for the REST API | [npm/sdk](npm/sdk) |
| [`@danmedia/cli`](https://www.npmjs.com/package/@danmedia/cli) | The `danmedia` command-line tool | [npm/cli](npm/cli) |
| [`@danmedia/mcp`](https://www.npmjs.com/package/@danmedia/mcp) | The MCP server over stdio (`npx -y @danmedia/mcp`) | [npm-package](npm-package) |

```bash
npm install @danmedia/sdk
npx @danmedia/cli pricing migration
npx -y @danmedia/mcp            # stdio MCP server; add "docs" or "sandbox" to pick a server
```

Stdio config for clients that cannot connect to remote servers:

```json
{
  "mcpServers": {
    "danmedia": { "command": "npx", "args": ["-y", "@danmedia/mcp"] }
  }
}
```

## Try it with curl

```bash
curl -s https://danmedia.co.il/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Discovery

- Server card: https://danmedia.co.il/.well-known/mcp/server-card.json
- MCP manifest: https://danmedia.co.il/.well-known/mcp.json
- Agent catalog: https://danmedia.co.il/.well-known/ai-catalog.json
- Site index for AI agents: https://danmedia.co.il/llms.txt

This repository holds copies of the public metadata files: `server-json/` (the entries published to the official MCP Registry, namespace `il.co.danmedia`) and `server-cards/`. The servers themselves run on the website.

## Contact

hello@danmedia.co.il · [danmedia.co.il](https://danmedia.co.il) · [LinkedIn](https://www.linkedin.com/company/dan-media-shopify-agency) · [Instagram](https://www.instagram.com/danmedia.agency/)
