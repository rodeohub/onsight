// Opens a components/<name>.examples.html page in Chromium with the built CSS and dist/isa.js.
// Shared by scripts/test-behavior.mjs and the verify-onsight skill. No server: files are routed from disk.
//
// As a command, it screenshots examples at 360px and 1024px, light and dark:
//   node scripts/behavior-harness.mjs <out dir> <name> [<name> ...]
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'http://onsight.test';
const types = { '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

export const launch = () => chromium.launch();

const html = (name, theme) => `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${name}</title><link rel="icon" href="data:,">
<link rel="stylesheet" href="/dist/fonts.css"><link rel="stylesheet" href="/dist/tokens.css"><link rel="stylesheet" href="/dist/components.css">
<style>body{margin:0;background:var(--isa-color-surface-page);color:var(--isa-color-text-default)}main{padding:var(--isa-space-4)}.row{display:flex;flex-wrap:wrap;gap:var(--isa-space-3)}</style>
<script type="module" src="/dist/isa.js"></script></head>
<body><main id="main">${readFileSync(path.join(root, 'components', `${name}.examples.html`), 'utf8')}</main></body></html>`;

// Returns { page, errors, close }. errors collects script errors and files that failed to load.
export async function openExample(browser, name, { width = 360, height = 740, theme = 'light', colorScheme = 'light', clock = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, hasTouch: false });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route(`${origin}/**`, (route) => {
    const file = path.join(root, decodeURIComponent(new URL(route.request().url()).pathname));
    if (file === path.join(root, 'example')) return route.fulfill({ contentType: 'text/html', body: html(name, theme) });
    try { return route.fulfill({ contentType: types[path.extname(file)], body: readFileSync(file) }); }
    catch { return route.fulfill({ status: 404, body: '' }); }
  });
  if (clock) await page.clock.install();
  await page.goto(`${origin}/example`);
  await page.evaluate(() => document.fonts.ready);
  return { page, errors, close: () => context.close() };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [out, ...names] = process.argv.slice(2);
  if (!out || !names.length) { console.error('Usage: node scripts/behavior-harness.mjs <out dir> <name> [<name> ...]'); process.exit(1); }
  mkdirSync(out, { recursive: true });
  const browser = await launch();
  for (const name of names) for (const width of [360, 1024]) for (const theme of ['light', 'dark']) {
    const { page, errors, close } = await openExample(browser, name, { width, theme });
    const file = path.join(out, `${name}-${width}-${theme}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`${file}  overflow: ${overflow}px  errors: ${errors.length ? errors.join('; ') : 'none'}`);
    await close();
  }
  await browser.close();
}
