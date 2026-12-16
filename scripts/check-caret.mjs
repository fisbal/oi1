// The line being typed is never left against an edge, in every app with a text area (Martin, 2026-12-15: coming back to
// the top of a letter, the first line stopped right under the ribbon and looked hidden by it; In 1 Notes and In 1 Mail
// did the same, and the code editor kept its line against the bottom edge).
//  - back on the first line (Ctrl+Home) the text area is scrolled all the way up, with its top margin showing, and the
//    line is not covered by anything;
//  - moving up through a long text, the cursor's line keeps a clear band under the top edge;
//  - typing far down a long text, the line keeps a clear band above the bottom edge (the code editor, whose text ends
//    where it ends, is only held to staying fully in view there).
// Checked on PC (at Martin's window size, where he saw it) and on a phone. Run: npm run check:caret (after npm run build).
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
const PORT = Number(process.env.PORT) || 4297;
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true });
const url = `http://localhost:${PORT}/`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ } await new Promise(r => setTimeout(r, 500)); }
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const out = [];
const ok = (name, cond) => out.push((cond ? 'OK  ' : 'FAIL') + ' ' + name);
const H = '.module-host:not([hidden])';
const BAND = 40; // the app keeps 48px; a few pixels are left for rounding and line heights

// Where the cursor's line is, in the scrolling box around it: how far under the top (or under the ribbon, or under a
// bar stuck at the top), how far above the bottom, how far the box is scrolled, and whether the line can be seen.
const where = (page, code) => page.evaluate(([H, code]) => {
  const host = document.querySelector(H), ribbon = host.querySelector('.ribbon').getBoundingClientRect();
  let line, scroller;
  if (code) { scroller = host.querySelector('.cm-scroller'); line = (host.querySelector('.cm-cursor-primary, .cm-cursor') ?? host.querySelector('.cm-activeLine')).getBoundingClientRect(); }
  else {
    const range = getSelection().getRangeAt(0), el = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
    line = range.getClientRects()[0] ?? el.getBoundingClientRect();
    for (scroller = el; scroller && scroller !== document.body && !(/(auto|scroll)/.test(getComputedStyle(scroller).overflowY) && scroller.scrollHeight > scroller.clientHeight + 1); scroller = scroller.parentElement);
  }
  const box = scroller.getBoundingClientRect();
  let top = Math.max(box.top, ribbon.bottom);
  for (const child of scroller.children) if (getComputedStyle(child).position === 'sticky') { const r = child.getBoundingClientRect(); if (r.top <= box.top + 1 && r.bottom < box.top + box.height / 2) top = Math.max(top, r.bottom); }
  const at = document.elementFromPoint(Math.max(box.left + 4, line.left + 2), line.top + line.height / 2);
  return { scroll: Math.round(scroller.scrollTop), above: Math.round(line.top - top), below: Math.round(Math.min(box.bottom, innerHeight) - line.bottom), seen: !!at && (code ? !!at.closest('.cm-editor') : !!at.closest('.ProseMirror')) };
}, [H, code]);

const APPS = [
  { app: 'In 1 Letter', text: '.sheet .ProseMirror.body-text' },
  { app: 'In 1 Notes', text: '.nt-text' },
  { app: 'In 1 Mail', text: '.ml-text' },
  { app: 'In 1 Code+', text: '.cm-content', code: true, before: async page => { const tpl = page.locator('.code .tpl').first(); if (await tpl.count()) { await tpl.click(); await page.waitForTimeout(1200); } } },
];
for (const [name, viewport] of [['pc', { width: 1288, height: 604 }], ['phone', { width: 390, height: 844 }]]) {
  for (const { app, text, code, before } of APPS) {
    const ctx = await browser.newContext({ viewport, locale: 'en-US', hasTouch: name === 'phone', isMobile: name === 'phone' });
    const page = await ctx.newPage(); page.on('pageerror', e => out.push('ERR ' + e.message));
    await page.addInitScript(() => { try { localStorage.setItem('oi1:language', 'en'); } catch { /* the preview frame of In 1 Code+ has no storage */ } });
    await page.goto(url); await page.waitForTimeout(2500);
    await page.locator(`.slab:has-text("${app}")`).first().click(); await page.waitForTimeout(3000);
    try {
      await before?.(page);
      await page.locator(`${H} ${text}`).locator('visible=true').first().click({ timeout: 5000 });
      if (code) await page.keyboard.press('Control+End');
      for (let i = 0; i < 60; i++) await page.keyboard.press('Enter');
      await page.keyboard.type('end'); await page.waitForTimeout(600);
      const far = await where(page, code);
      ok(`${name} ${app}: typing far down, the line keeps clear of the bottom edge (${far.below}px, scrolled ${far.scroll})`, far.scroll > 300 && far.seen && far.below >= (code ? 4 : BAND));
      for (let i = 0; i < 35; i++) await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(600);
      const up = await where(page, code);
      ok(`${name} ${app}: moving up, the line keeps a clear band under the top edge (${up.above}px, scrolled ${up.scroll})`, up.scroll > 0 && up.seen && up.above >= BAND);
      await page.keyboard.press('Control+Home'); await page.waitForTimeout(600);
      const back = await where(page, code);
      ok(`${name} ${app}: back on the first line, the top of the text is shown (scrolled ${back.scroll}, ${back.above}px under the edge)`, back.scroll === 0 && back.seen && back.above >= (code ? 4 : 20));
    } catch (e) { out.push(`FAIL ${name} ${app}: ${String(e).slice(0, 160)}`); }
    await ctx.close();
  }
}
console.log(out.join('\n'));
await browser.close(); try { process.kill(-server.pid); } catch { /* already stopped */ }
const bad = out.filter(l => !l.startsWith('OK'));
if (bad.length) { console.error(`\n${bad.length} problem(s): a line is left against an edge.`); process.exit(1); }
console.log(`\nCursor line: ${out.length} checks passed, 0 problems.`);
