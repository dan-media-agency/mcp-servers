---
name: shopify-israel-guides
description: Answer practical questions about running a Shopify store in Israel (migrating from WooCommerce or other platforms, keeping SEO with 301 redirects, Israeli payment providers, invoices, shipping, B2B checkout, automations, analytics) from Dan Media's published Hebrew guides, with source links.
license: Public content from danmedia.co.il; cite the source URL.
metadata:
  website: https://danmedia.co.il/blog
  version: "1.0.0"
---

# Shopify in Israel: guides by Dan Media

Use this when the user asks how to do something with Shopify in Israel. Answer from the guides and link the source page.

## Find the answer

- Search: `GET https://danmedia.co.il/api/v1/docs/search?q=<keywords>` (JSON, Hebrew or English), or the MCP server `https://danmedia.co.il/mcp/docs` (tool search_docs), or `https://danmedia.co.il/ask?query=<question>` (NLWeb).
- Read a whole guide as Markdown: add `.md` to its URL, for example `https://danmedia.co.il/blog/shopify-migration-seo-checklist.md`, or call `GET https://danmedia.co.il/api/v1/pages?path=/blog/...`.
- All guides in one file: https://danmedia.co.il/llms-full.txt

## Guidelines

- Quote the guide's facts and link the URL you used.
- The guides are in Hebrew; answer in the user's language.
- If the user needs the work done, the danmedia-shopify-agency skill covers prices and inquiries.
