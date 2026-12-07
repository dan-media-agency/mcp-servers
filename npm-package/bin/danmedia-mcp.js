#!/usr/bin/env node
// Dan Media MCP server over stdio.
// A small, dependency-free bridge: reads JSON-RPC messages (one per line) from stdin,
// forwards them to the public Streamable HTTP endpoint at https://danmedia.co.il/mcp
// and writes the responses to stdout. No API key, sign-up or OAuth is needed.
//
// Usage:
//   npx -y @danmedia/mcp            # production server (services, pricing, case studies, inquiries)
//   npx -y @danmedia/mcp docs       # docs server (Shopify guides for Israeli merchants)
//   npx -y @danmedia/mcp sandbox    # test environment: inquiries are never sent
//   DANMEDIA_MCP_URL=https://... npx -y @danmedia/mcp   # custom endpoint

'use strict';

const readline = require('node:readline');

const ENDPOINTS = {
  production: 'https://danmedia.co.il/mcp',
  docs: 'https://danmedia.co.il/mcp/docs',
  sandbox: 'https://danmedia.co.il/mcp/sandbox',
};

const arg = (process.argv[2] || '').replace(/^--/, '');
if (arg === 'help' || arg === 'h') {
  process.stderr.write(
    'Usage: danmedia-mcp [production|docs|sandbox]\n' +
      'Bridges stdio to the Dan Media MCP servers. Docs: https://danmedia.co.il/developers\n'
  );
  process.exit(0);
}
if (arg === 'version' || arg === 'v') {
  process.stdout.write(require('../package.json').version + '\n');
  process.exit(0);
}

const url = process.env.DANMEDIA_MCP_URL || ENDPOINTS[arg || 'production'];
if (!url) {
  process.stderr.write(`danmedia-mcp: unknown server "${arg}". Use production, docs or sandbox.\n`);
  process.exit(2);
}

let sessionId = null;
let protocolVersion = null;
let queue = Promise.resolve();
let pending = 0;
let stdinClosed = false;

function write(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function errorFor(msg, code, message) {
  if (msg && msg.id !== undefined && msg.id !== null) {
    write({ jsonrpc: '2.0', id: msg.id, error: { code, message } });
  }
}

function parseSse(text) {
  const out = [];
  for (const block of text.split(/\r?\n\r?\n/)) {
    const data = block
      .split(/\r?\n/)
      .filter((l) => l.startsWith('data:'))
      .map((l) => l.slice(5).replace(/^ /, ''))
      .join('\n');
    if (data) {
      try {
        out.push(JSON.parse(data));
      } catch {
        /* ignore malformed event */
      }
    }
  }
  return out;
}

async function forward(msg) {
  const headers = {
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
    'user-agent': 'danmedia-mcp-stdio',
  };
  if (sessionId) headers['mcp-session-id'] = sessionId;
  if (protocolVersion) headers['mcp-protocol-version'] = protocolVersion;

  let res;
  try {
    res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(msg) });
  } catch (e) {
    errorFor(msg, -32000, `Could not reach ${url}: ${e.message}`);
    return;
  }

  const sid = res.headers.get('mcp-session-id');
  if (sid) sessionId = sid;

  const text = await res.text();
  if (res.status === 202 || !text.trim()) return; // notification / response accepted

  const type = res.headers.get('content-type') || '';
  let messages = [];
  if (type.includes('text/event-stream')) {
    messages = parseSse(text);
  } else {
    try {
      const body = JSON.parse(text);
      messages = Array.isArray(body) ? body : [body];
    } catch {
      errorFor(msg, -32000, `HTTP ${res.status} from ${url}`);
      return;
    }
  }

  for (const m of messages) {
    if (m && m.result && m.result.protocolVersion && msg.method === 'initialize') {
      protocolVersion = m.result.protocolVersion;
    }
    write(m);
  }
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });

rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    write({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    return;
  }
  pending++;
  // Keep order: initialize must finish (and set the session) before later calls.
  queue = queue
    .then(() => forward(msg))
    .catch((e) => errorFor(msg, -32603, String((e && e.message) || e)))
    .finally(() => {
      pending--;
      if (stdinClosed && pending === 0) process.exit(0);
    });
});

rl.on('close', () => {
  stdinClosed = true;
  if (pending === 0) process.exit(0);
});
