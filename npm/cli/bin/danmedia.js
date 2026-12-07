#!/usr/bin/env node
// @danmedia/cli: command-line access to the Dan Media REST API.
// Docs: https://danmedia.co.il/developers

import { createInterface } from 'node:readline/promises';
import { readFileSync } from 'node:fs';
import { DanMedia, DanMediaError } from '@danmedia/sdk';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const HELP = `danmedia ${pkg.version}: Dan Media (Shopify agency, Israel) from the command line

Usage: danmedia <command> [arguments] [options]

Commands:
  services                 What Dan Media does
  pricing [service]        Packages and prices in ILS (service: store_build | migration)
  cases                    Live Shopify stores built by Dan Media
  search <query>           Search the website
  docs <query>             Search the Shopify guides for Israeli merchants
  page <path>              A page as Markdown, e.g. danmedia page /pricing
  ask <question>           Ask a question in natural language (NLWeb)
  inquiry                  Send a project inquiry (asks you to confirm first)
      --name <name> --phone <phone> --email <email>
      [--store-url <url>] [--platform <name>] [--message <text>]
      [--dry-run]          Validate and show the submission without sending it
      [--yes]              Skip the confirmation prompt
  job <id>                 Status of an async job
  mcp                      Print MCP client config for the Dan Media MCP server
  info                     API index and links

Options:
  --sandbox                Use the sandbox test environment (inquiries are never sent)
  --json                   Print raw JSON
  --limit <n>              Items per page for list and search commands
  --all                    Fetch every page (list and search commands)
  -h, --help               Show this help
  -v, --version            Show the version

Examples:
  npx @danmedia/cli pricing migration
  npx @danmedia/cli docs "SEO during migration"
  npx @danmedia/cli inquiry --sandbox --name "Test" --phone 050-123-4567 --email test@example.com

Docs: https://danmedia.co.il/developers`;

function parseArgs(argv) {
  const out = { _: [], flags: {} };
  const booleans = new Set(['sandbox', 'json', 'all', 'dry-run', 'yes', 'help', 'version']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.flags.help = true;
    else if (a === '-v') out.flags.version = true;
    else if (a === '-y') out.flags.yes = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq > -1 ? a.slice(2, eq) : a.slice(2);
      if (eq > -1) out.flags[key] = a.slice(eq + 1);
      else if (booleans.has(key)) out.flags[key] = true;
      else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) out.flags[key] = argv[++i];
      else out.flags[key] = true;
    } else out._.push(a);
  }
  return out;
}

const { _: args, flags } = parseArgs(process.argv.slice(2));
const cmd = args.shift();
const dm = new DanMedia({ sandbox: Boolean(flags.sandbox), userAgent: `danmedia-cli/${pkg.version}` });
const limit = flags.limit ? Number(flags.limit) : undefined;

const print = (s = '') => process.stdout.write(s + '\n');
const json = (v) => print(JSON.stringify(v, null, 2));

function need(value, what) {
  if (!value || value === true) {
    process.stderr.write(`danmedia: missing ${what}. Run "danmedia --help".\n`);
    process.exit(2);
  }
  return value;
}

async function list(method, key, ...rest) {
  if (flags.all) {
    const items = [];
    for await (const it of dm.paginate(method, ...rest)) items.push(it);
    return { [key]: items };
  }
  return method === 'search' || method === 'searchDocs'
    ? dm[method](rest[0], { ...rest[1] })
    : dm[method]({ ...rest[0] });
}

function showResults(data) {
  const results = data.results || [];
  if (!results.length) return print('No results.');
  for (const r of results) {
    print(`• ${r.title || r.name || r.url}`);
    if (r.url) print(`  ${r.url}`);
    const snippet = r.snippet || r.summary || r.description;
    if (snippet) print(`  ${String(snippet).replace(/\s+/g, ' ').slice(0, 200)}`);
  }
  if (data.next_cursor) print(`\nMore results: add --all`);
}

async function confirm(question) {
  if (!process.stdin.isTTY) return false;
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  const answer = (await rl.question(question)).trim().toLowerCase();
  rl.close();
  return answer === 'y' || answer === 'yes' || answer === 'כן';
}

async function main() {
  if (flags.version) return print(pkg.version);
  if (!cmd || flags.help || cmd === 'help') return print(HELP);

  switch (cmd) {
    case 'services': {
      const data = await list('listServices', 'services', { limit });
      if (flags.json) return json(data);
      for (const s of data.services || []) {
        print(`• ${s.name_en}${s.name_he ? ` (${s.name_he})` : ''}`);
        if (s.summary) print(`  ${s.summary}`);
        if (s.url) print(`  ${s.url}`);
      }
      if (data.contact) print(`\nContact: ${data.contact.email} · ${data.contact.phone} · ${data.contact.contact_page}`);
      return;
    }
    case 'pricing': {
      const data = await dm.getPricing({ service: args[0] });
      return json(data);
    }
    case 'cases':
    case 'case-studies': {
      const data = await list('getCaseStudies', 'stores', { limit });
      if (flags.json) return json(data);
      for (const s of data.stores || []) {
        print(`• ${s.name}: ${s.url}`);
        if (s.work) print(`  ${s.work}`);
      }
      if (data.next_cursor) print(`\nMore stores: add --all`);
      return;
    }
    case 'search':
    case 'docs': {
      const q = need(args.join(' '), 'search query');
      const data = await list(cmd === 'docs' ? 'searchDocs' : 'search', 'results', q, { limit });
      return flags.json ? json(data) : showResults(data);
    }
    case 'page': {
      const data = await dm.getPage(need(args[0], 'page path'));
      if (flags.json) return json(data);
      return print(data.markdown || data.content || JSON.stringify(data, null, 2));
    }
    case 'ask': {
      const data = await dm.ask(need(args.join(' '), 'question'));
      if (flags.json) return json(data);
      return showResults({
        results: (data.results || []).map((r) => ({
          title: r.name,
          url: r.url,
          snippet: r.description || (r.schema_object && r.schema_object.description),
        })),
      });
    }
    case 'inquiry': {
      const inquiry = {
        name: need(flags.name, '--name'),
        phone: need(flags.phone, '--phone'),
        email: need(flags.email, '--email'),
      };
      if (flags['store-url']) inquiry.store_url = flags['store-url'];
      if (flags.platform) inquiry.platform = flags.platform;
      if (flags.message) inquiry.message = flags.message;

      // Always validate first, so the user sees exactly what would be sent.
      const preview = await dm.submitInquiry(inquiry, { dryRun: true });
      if (flags['dry-run']) return json(preview);

      process.stderr.write(
        `\nThis will be sent to Dan Media${dm.sandbox ? ' (sandbox: nothing is actually sent)' : ''}:\n` +
          JSON.stringify(inquiry, null, 2) +
          '\n\n'
      );
      if (!flags.yes && !(await confirm('Send it? [y/N] '))) {
        process.stderr.write(
          process.stdin.isTTY ? 'Not sent.\n' : 'Not sent: add --yes to confirm when not running interactively.\n'
        );
        process.exitCode = 1;
        return;
      }
      const result = await dm.submitInquiry(inquiry);
      return json(result);
    }
    case 'job':
      return json(await dm.getJob(need(args[0], 'job id')));
    case 'mcp':
      return json({
        mcpServers: {
          danmedia: { type: 'http', url: 'https://danmedia.co.il/mcp' },
          'danmedia-docs': { type: 'http', url: 'https://danmedia.co.il/mcp/docs' },
        },
      });
    case 'info':
      return json(await dm.index());
    default:
      process.stderr.write(`danmedia: unknown command "${cmd}". Run "danmedia --help".\n`);
      process.exitCode = 2;
  }
}

main().catch((e) => {
  if (e instanceof DanMediaError) {
    process.stderr.write(`danmedia: ${e.message}${e.status ? ` (HTTP ${e.status})` : ''}\n`);
    if (e.retryAfter) process.stderr.write(`Rate limited: try again in ${e.retryAfter} seconds.\n`);
  } else {
    process.stderr.write(`danmedia: ${e && e.message ? e.message : e}\n`);
  }
  process.exitCode = 1;
});
