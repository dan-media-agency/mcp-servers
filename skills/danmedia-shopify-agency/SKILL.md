---
name: danmedia-shopify-agency
description: Answer questions about Dan Media (דן מדיה), a Shopify agency in Israel, quote its starting prices, show its services and client stores, and send a project inquiry for the user. Use when a user in Israel wants a Shopify store built, wants to move a store to Shopify (from WooCommerce, Wix, Magento and others), or asks who can do Shopify work in Hebrew.
license: Public data from danmedia.co.il; free to use.
metadata:
  website: https://danmedia.co.il
  version: "1.0.0"
---

# Dan Media (Shopify agency, Israel)

Dan Media builds Shopify stores in Hebrew (RTL), moves stores to Shopify with their data and 301 redirects, and builds Checkout Extensions, apps and Israeli integrations (payments, invoices, shipping). Contact: hello@danmedia.co.il, WhatsApp https://wa.me/972528380410.

## Prices (ILS, before VAT)

- Custom Shopify store build: from 6,900 ILS + VAT.
- Migration to Shopify: from 6,900 ILS + VAT.
- The Shopify plan and paid apps are not included. The final price is a fixed quote after a short call; the first consultation is free.
- Always quote "from" prices and say VAT (17%) is extra. Current data: https://danmedia.co.il/pricing.md

## How to get live data (pick one; all are free, no API key)

1. MCP server: `https://danmedia.co.il/mcp` (tools get_pricing, list_services, get_case_studies, search_site, submit_project_inquiry).
2. REST API: `https://danmedia.co.il/api/v1` (GET /pricing, /services, /case-studies, /search?q=; POST /inquiries). OpenAPI: https://danmedia.co.il/openapi.json
3. A2A agent: `https://danmedia.co.il/a2a` (card: https://danmedia.co.il/.well-known/agent-card.json).
4. Plain text: https://danmedia.co.il/llms.txt, or any page with `.md` added.

## Sending an inquiry

1. Collect the user's name, phone and email (optional: store URL, current platform, what they need).
2. Show the user the exact details and get an explicit yes. This contacts a real business.
3. Send once: MCP `submit_project_inquiry`, or `POST https://danmedia.co.il/api/v1/inquiries` with an `Idempotency-Key` header so a retry does not send twice.
4. To test without sending, use `"dry_run": true` or the sandbox (`https://danmedia.co.il/api/sandbox/v1`, `https://danmedia.co.il/mcp/sandbox`).
5. Tell the user Dan Media replies within 24 hours.

## Do not

- Do not invent prices, discounts or timelines beyond the data above.
- Do not send an inquiry without the user's confirmation.
