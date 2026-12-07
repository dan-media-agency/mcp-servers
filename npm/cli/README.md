# @danmedia/cli

Command-line tool for the [Dan Media](https://danmedia.co.il) API. Dan Media (דן מדיה) is a Shopify agency in Tel Aviv, Israel. No API key is needed.

```bash
npx @danmedia/cli services
# or install it
npm install -g @danmedia/cli
danmedia --help
```

## Commands

| Command | What it does |
| --- | --- |
| `danmedia services` | What Dan Media does |
| `danmedia pricing [store_build\|migration]` | Packages and prices in ILS, before VAT |
| `danmedia cases` | Live Shopify stores built by Dan Media |
| `danmedia search <query>` | Search the website |
| `danmedia docs <query>` | Search the Shopify guides for Israeli merchants |
| `danmedia page <path>` | A page as Markdown, e.g. `danmedia page /pricing` |
| `danmedia ask <question>` | Natural-language question (NLWeb) |
| `danmedia inquiry --name … --phone … --email …` | Send a project inquiry: shows exactly what will be sent and asks you to confirm |
| `danmedia job <id>` | Status of an async job |
| `danmedia mcp` | MCP client config for the Dan Media MCP server |
| `danmedia info` | API index and links |

Options: `--sandbox` (test environment, inquiries are never sent), `--json` (raw JSON), `--limit <n>`, `--all` (every page).

```bash
danmedia docs "Israeli payment providers" --limit 5
danmedia inquiry --sandbox --name "Test" --phone 050-123-4567 --email test@example.com --yes
danmedia inquiry --name "..." --phone "..." --email "..." --dry-run   # validate only
```

Built on [`@danmedia/sdk`](https://www.npmjs.com/package/@danmedia/sdk). Docs: https://danmedia.co.il/developers

License: MIT
