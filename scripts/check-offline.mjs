// Checks the service worker (public/sw.js) like a person who uses Office In 1 every day, on a copy of the build:
//  - versioned files (assets/) are kept on the device and a second start asks the server for none of them;
//  - the page itself is still asked for at every start, so a new version shows up at the next start (rule 14:
//    the Microsoft Store app is this site and must always update);
//  - the app opens offline, an app (In 1 Letter) included;
//  - on a slow line the copy on the device opens within about 4 s, and the new version is still kept for next time;
//  - no error page is ever kept.
// Run after `npm run build`:  node scripts/check-offline.mjs
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, createReadStream } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const PORT = 4248;
const ROOT = mkdtempSync(path.join(tmpdir(), 'oi1-offline-'));
cpSync('dist', ROOT, { recursive: true });
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.webp': 'image/webp' };
let delayPage = 0;
let hits = [];
// A plain static server like GitHub Pages: files change only when a new version is published.
const server = http.createServer(async (req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  hits.push(p);
  if (p === '/index.html' && delayPage) await new Promise(r => setTimeout(r, delayPage));
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !existsSync(f)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
  createReadStream(f).pipe(res);
}).listen(PORT);
const url = `http://localhost:${PORT}/`;

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const results = [];
const check = (ok, what) => { results.push(ok); console.log(`${ok ? 'ok ' : 'BAD'} ${what}`); };
const index = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const publish = version => writeFileSync(path.join(ROOT, 'index.html'), index.replace('<title>', `<meta name="oi1-version" content="${version}"><title>`));
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'fr-FR' });
  const page = await ctx.newPage();
  await page.goto(url);
  await page.locator('.slab:visible').first().waitFor();
  // main.tsx registers the worker on https only; localhost counts as secure, so it is registered here by hand.
  await page.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.locator('.slab:visible:has-text("In 1 Letter")').first().click();
  const ribbon = page.locator('.module-host:not([hidden]) .ribbon-tabs [role=tab]').first();
  await ribbon.waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
  const kept = await page.evaluate(async () => (await (await caches.open('oi1-assets-v1')).keys()).length);
  check(kept > 5, `the app's versioned files are kept on the device (${kept})`);
  const bad = await page.evaluate(async () => {
    let n = 0;
    for (const name of await caches.keys()) { const c = await caches.open(name); for (const r of await c.keys()) if ((await c.match(r)).status !== 200) n++; }
    return n;
  });
  check(bad === 0, 'no error page is kept');

  hits = [];
  await page.reload();
  await ribbon.waitFor({ timeout: 30000 });
  const asked = hits.filter(h => h.startsWith('/assets/')).length;
  check(asked === 0, `a second start asks the server for ${asked} versioned files (none needed)`);
  check(hits.includes('/index.html'), 'a second start still asks the server for the page (updates)');

  await ctx.setOffline(true);
  await page.reload().catch(() => {});
  check(await ribbon.waitFor({ timeout: 15000 }).then(() => true, () => false), 'opens without internet, In 1 Letter and its ribbon included');
  await ctx.setOffline(false);

  publish('v2');
  await page.reload();
  await page.waitForTimeout(1500);
  check(await page.evaluate(() => document.querySelector('meta[name=oi1-version]')?.getAttribute('content')) === 'v2', 'a new version shows at the next start');

  publish('v3');
  delayPage = 8000;
  const t0 = Date.now();
  await page.reload({ waitUntil: 'domcontentloaded' });
  const took = Date.now() - t0;
  check(took < 6500, `on a slow line the copy on the device opens in ${took} ms`);
  await page.waitForTimeout(6000);
  delayPage = 0;
  await page.reload();
  await page.waitForTimeout(1500);
  check(await page.evaluate(() => document.querySelector('meta[name=oi1-version]')?.getAttribute('content')) === 'v3', 'the version that came in slowly is kept for the next start');
  await ctx.close();
} finally {
  await browser.close();
  server.close();
  rmSync(ROOT, { recursive: true, force: true });
}
const failed = results.filter(r => !r).length;
console.log(failed ? `\n${failed} problems` : `\nOffline and updates work: ${results.length} checks passed.`);
process.exit(failed ? 1 : 0);
