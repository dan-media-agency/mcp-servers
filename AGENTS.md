# AGENTS.md: working with Dan Media

Dan Media (דן מדיה) is a Shopify agency in Israel. Everything below is public and free: no API key, sign-up or OAuth needed.

## Pick an interface

| You are | Use | Entry point |
|---|---|---|
| An MCP client (Claude, ChatGPT, Cursor, VS Code) | MCP, Streamable HTTP | `https://danmedia.co.il/mcp`, `https://danmedia.co.il/mcp/docs` |
| An A2A agent | A2A 0.3, JSON-RPC, streaming | `https://danmedia.co.il/a2a` (card: `/.well-known/agent-card.json`) |
| Code / any HTTP client | REST + OpenAPI 3.1 | `https://danmedia.co.il/api/v1`, `https://danmedia.co.il/openapi.json` |
| A search or NLWeb client | NLWeb | `https://danmedia.co.il/ask?query=...` (JSON or `streaming=true`) |
| An agent in the browser | WebMCP | Any page of danmedia.co.il registers 7 tools |
| A skills-based agent | Agent Skills | [`skills/`](skills) here, or `https://danmedia.co.il/.well-known/skills/index.json` |
| Reading text | Markdown | `https://danmedia.co.il/llms.txt`, or any page with `.md` added |

## Rules

- Prices are "from" prices in ILS before VAT (17%): store build and migration both from 6,900 ILS + VAT. Do not invent other prices.
- Sending a project inquiry contacts a real business. Show the user the exact details and get an explicit yes first. On A2A, send `"user_confirmed": true`; on the REST API, send an `Idempotency-Key`.
- Test without sending: `"dry_run": true`, or the sandboxes `https://danmedia.co.il/api/sandbox/v1`, `https://danmedia.co.il/mcp/sandbox`, `https://danmedia.co.il/a2a/sandbox`.
- Limits: 120 requests per minute per client (429 + `Retry-After`). Optional OAuth client credentials (`/oauth/register`, `/oauth/token`) raise it to 600 per client.

## Files in this repository

- `skills/*/SKILL.md`: Agent Skills.
- `a2a/agent-card.json`: copy of the A2A agent card.
- `openapi.json`: copy of the OpenAPI description.
- `server-json/`: MCP Registry entries (`il.co.danmedia/mcp`, `il.co.danmedia/docs`).
- `server-cards/`, `.well-known/`: copies of the discovery files. `llms.txt`: copy of the site guide.

The live files on danmedia.co.il are the source of truth; these copies are refreshed when they change. Developer page: https://danmedia.co.il/developers

## npm packages

- `@danmedia/sdk` (npm/sdk): API client. Inquiries: `dm.submitInquiry(data, { dryRun: true })` validates without sending.
- `@danmedia/cli` (npm/cli): `danmedia` command. `danmedia inquiry` always shows the submission and asks for confirmation.
- `@danmedia/mcp` (npm-package): stdio bridge to https://danmedia.co.il/mcp.

Never send a real inquiry without the user's explicit confirmation. Use `--sandbox` / `{ sandbox: true }` for tests.
