// Checks the ways files and shortcuts reach Office In 1 from outside (src/shell/launch.ts, manifest, public/sw.js):
//  - the manifest declares file handlers (docx, xlsx, csv, pptx), a share target and shortcuts, and keeps the
//    Store identity (id, start_url, scope, name) unchanged (rule 14);
//  - a shortcut (?new=letter, ?new=class) opens that app, and the address goes back to the plain one;
//  - a Word file shared from another app (the POST the phone sends) reaches the service worker and opens in Letter;
//  - a file double-clicked in Windows (window.launchQueue) opens in the right app, Excel file in In 1 Class.
// Run after `npm run build`:  node scripts/check-launch.mjs
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import JSZip from 'jszip';
import { chromium } from 'playwright';

const PORT = 4249;
const ROOT = path.resolve('dist');
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !existsSync(f)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  createReadStream(f).pipe(res);
}).listen(PORT);
const url = `http://localhost:${PORT}/`;
const results = [];
const check = (ok, what) => { results.push(ok); console.log(`${ok ? 'ok ' : 'BAD'} ${what}`); };

// 1. The manifest.
const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
check(m.id === '/oi1/' && m.start_url === './' && m.scope === './' && m.name === 'Office In 1', 'the Store identity is unchanged (id, start_url, scope, name)');
const exts = (m.file_handlers ?? []).flatMap(h => Object.values(h.accept).flat());
check(['.docx', '.xlsx', '.csv', '.pptx'].every(e => exts.includes(e)), `file handlers for Word, Excel, CSV, PowerPoint (${exts.join(' ')})`);
// File-type icons (Martin 2026-12-14: Windows showed a tiny logo on a blank page): each handler has its own action, so
// Windows makes one association per app, and its own icons of 256 px and more, that exist and are square PNGs.
const pngSize = f => { const b = readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const iconOk = (h, dir) => (h.icons ?? []).some(i => i.sizes === '256x256') && h.icons.every(i => {
  const f = path.join(dir, i.src); if (!existsSync(f)) return false; const [w, hh] = pngSize(f); return i.sizes === `${w}x${hh}` && w === hh;
});
check(m.file_handlers.every(h => iconOk(h, 'dist')), 'each file type has its own big file icon (256 px PNG, exists, right size)');
check(new Set(m.file_handlers.map(h => h.action)).size === m.file_handlers.length && m.file_handlers.every(h => /^\.\/\?open=[a-z]+$/.test(h.action)), 'one action per file handler (separate Windows associations)');
check(m.share_target?.method === 'POST' && m.share_target.params.files?.[0]?.name === 'files', 'a share target that receives files');
check((m.shortcuts ?? []).length >= 3 && m.shortcuts.every(s => /^\.\/\?new=[a-z]+$/.test(s.url)), 'shortcuts open new documents');

// 1b. The apps that install alone: own identity, own icons, own file types; the main one keeps the Store identity.
for (const [id, name, ext] of [['letter', 'In 1 Letter', '.docx'], ['class', 'In 1 Class', '.xlsx'], ['stage', 'In 1 Stage', '.pptx'], ['image', 'In 1 Image', '.png']]) {
  const a = JSON.parse(readFileSync(`dist/apps/${id}/manifest.webmanifest`, 'utf8'));
  const aexts = (a.file_handlers ?? []).flatMap(h => Object.values(h.accept).flat());
  check(a.id === `/oi1/apps/${id}/` && a.name === name && a.start_url === './' && a.scope === './' && aexts.includes(ext)
    && a.icons.every(i => existsSync(`dist/apps/${id}/${i.src}`)) && a.file_handlers.every(h => iconOk(h, `dist/apps/${id}`)), `${name} installs alone: own id, name, icons, file icon, opens ${ext}`);
}
const page0 = readFileSync('dist/apps/letter/index.html', 'utf8');
check(page0.includes('<base href="../../">') && page0.includes('href="apps/letter/manifest.webmanifest"') && !page0.includes('href="manifest.webmanifest"'), 'the In 1 Letter page links its own manifest and Office In 1\'s files');

// A tiny real Word file, made like Word makes it.
async function docx(text) {
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`);
  return z.generateAsync({ type: 'nodebuffer' });
}

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
try {
  for (const [name, opts] of [['PC', { viewport: { width: 1440, height: 900 } }], ['Phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    const ctx = await browser.newContext({ ...opts, locale: 'en-US' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => d.dismiss());
    const host = page.locator('.module-host:not([hidden])');

    // 2. Shortcuts.
    await page.goto(`${url}?new=letter`);
    check(await host.locator('.ProseMirror:visible').first().waitFor({ timeout: 20000 }).then(() => true, () => false), `${name}: the "New letter" shortcut opens In 1 Letter`);
    check(!(await page.evaluate(() => location.search)), `${name}: the address goes back to the plain one`);
    const ctx2 = await browser.newContext({ ...opts, locale: 'en-US' });
    const p2 = await ctx2.newPage();
    await p2.goto(`${url}?new=class`);
    check(await p2.locator('.module-host:not([hidden]) .tab:has-text("Class"), .tab-strip :text("Untitled sheet"), .module-host:not([hidden]) [role=grid], .module-host:not([hidden]) .grid').first().waitFor({ timeout: 20000 }).then(() => true, () => false), `${name}: the "New sheet" shortcut opens In 1 Class`);
    await ctx2.close();

    // 3. Share target: the phone POSTs the file to ./share; the service worker keeps it and the app opens it.
    await page.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
    const bytes = [...await docx('Shared from the phone')];
    await page.evaluate(async b => {
      const fd = new FormData();
      fd.append('files', new File([new Uint8Array(b)], 'shared.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
      const form = document.createElement('form');
      form.method = 'POST'; form.action = './share'; form.enctype = 'multipart/form-data';
      const input = document.createElement('input'); input.type = 'file'; input.name = 'files';
      const dt = new DataTransfer(); dt.items.add(fd.get('files')); input.files = dt.files;
      form.append(input); document.body.append(form); form.submit();
    }, bytes);
    check(await page.locator('.ProseMirror:has-text("Shared from the phone")').first().waitFor({ timeout: 20000 }).then(() => true, () => false), `${name}: a Word file shared from another app opens in In 1 Letter`);
    check(!(await page.evaluate(() => location.search)), `${name}: after a share the address goes back to the plain one`);

    // 4. Double-click in Windows: launchQueue hands file handles to the app (simulated before the app starts).
    const ctx3 = await browser.newContext({ ...opts, locale: 'en-US' });
    const p3 = await ctx3.newPage();
    p3.on('pageerror', e => errors.push(e.message));
    const word = [...await docx('Opened by double-click')];
    await p3.addInitScript(b => {
      const file = new File([new Uint8Array(b)], 'report.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      const handle = { kind: 'file', name: 'report.docx', getFile: async () => file };
      // Chromium has its own (read-only) launchQueue: replaced for the test.
      Object.defineProperty(window, 'launchQueue', { configurable: true, value: { setConsumer: fn => setTimeout(() => fn({ files: [handle] }), 0) } });
    }, word);
    await p3.goto(`${url}?open=letter`);
    check(await p3.locator('.ProseMirror:has-text("Opened by double-click")').first().waitFor({ timeout: 20000 }).then(() => true, () => false), `${name}: a Word file double-clicked in Windows opens in In 1 Letter`);
    check(!(await p3.evaluate(() => location.search)), `${name}: after a double-click the address goes back to the plain one`);
    await ctx3.close();
    // 5. Each app installs alone (apps/<id>/, Windows "Open with" shows "In 1 Class"): its page opens that app,
    //    with Office In 1's own files and service worker.
    const ctx4 = await browser.newContext({ ...opts, locale: 'en-US' });
    const p4 = await ctx4.newPage();
    p4.on('pageerror', e => errors.push(e.message));
    const missing = [];
    p4.on('response', r => { if (r.status() >= 400 && r.url().startsWith(url)) missing.push(r.url()); });
    await p4.goto(`${url}apps/class/`);
    check(await p4.locator('.module-host:not([hidden]) [role=grid], .module-host:not([hidden]) .grid').first().waitFor({ timeout: 20000 }).then(() => true, () => false), `${name}: In 1 Class installed alone opens on In 1 Class`);
    check(await p4.evaluate(async () => { const r = await navigator.serviceWorker.register('sw.js'); return new URL(r.scope).pathname; }) === '/', `${name}: the app alone uses Office In 1's service worker`);
    check(!missing.length, `${name}: every file of the app alone loads${missing.length ? `: ${missing.join(' ')}` : ''}`);
    const p5 = await ctx4.newPage();
    await p5.addInitScript(b => {
      const file = new File([new Uint8Array(b)], 'memo.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      Object.defineProperty(window, 'launchQueue', { configurable: true, value: { setConsumer: fn => setTimeout(() => fn({ files: [{ kind: 'file', name: 'memo.docx', getFile: async () => file }] }), 0) } });
    }, [...await docx('Opened with In 1 Letter')]);
    await p5.goto(`${url}apps/letter/`);
    check(await p5.locator('.ProseMirror:has-text("Opened with In 1 Letter")').first().waitFor({ timeout: 20000 }).then(() => true, () => false), `${name}: "Open with > In 1 Letter" opens the file`);
    await ctx4.close();

    check(!errors.length, `${name}: no script errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
const failed = results.filter(r => !r).length;
console.log(failed ? `\n${failed} problems` : `\nFiles and shortcuts reach Office In 1: ${results.length} checks passed.`);
process.exit(failed ? 1 : 0);
