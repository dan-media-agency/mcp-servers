# @danmedia/mcp

MCP server for **Dan Media** (דן מדיה), a Shopify agency in Tel Aviv, Israel. It lets AI assistants look up the agency's services, prices (ILS, before VAT), case studies and Shopify guides for Israeli merchants, and send a project inquiry after the user confirms.

This package is a small stdio bridge, with no dependencies, to the public Streamable HTTP server at `https://danmedia.co.il/mcp`. No API key, sign-up or OAuth is needed.

## Use

Claude Desktop, Cursor, VS Code and other MCP clients:

```json
{
  "mcpServers": {
    "danmedia": {
      "command": "npx",
      "args": ["-y", "@danmedia/mcp"]
    }
  }
}
```

Clients that support remote servers can connect directly to `https://danmedia.co.il/mcp` instead.

### Servers

| Argument | Endpoint | What it is |
| --- | --- | --- |
| *(none)* or `production` | `https://danmedia.co.il/mcp` | Services, pricing, case studies, site search, project inquiries |
| `docs` | `https://danmedia.co.il/mcp/docs` | Shopify guides: migration SEO, Israeli payments, B2B and more |
| `sandbox` | `https://danmedia.co.il/mcp/sandbox` | Test environment: inquiries are validated but never sent |

Example: `npx -y @danmedia/mcp sandbox`. You can also set `DANMEDIA_MCP_URL` to any endpoint.

## Tools

- `search_site`: search pages, guides and case studies
- `get_pricing`: packages and prices in ILS
- `list_services`: what the agency does
- `get_case_studies`: live Shopify stores built by Dan Media
- `submit_project_inquiry`: send an inquiry; pass `dry_run: true` to validate without sending

## Links

- Developer docs: https://danmedia.co.il/developers
- OpenAPI: https://danmedia.co.il/openapi.json
- MCP Registry name: `il.co.danmedia/mcp`
- Source: https://github.com/dan-media-agency/mcp-servers

License: MIT
