// In 1 Track, the proving ground (Martin, 2026-12-14: "something that can test if Letter works well... like we test a
// new car, to see the performance and the quality... compared against Microsoft 365 and others. I want the best").
// The track is Martin's own tool: its button is hidden until the word count is held for three seconds on that device.
// Opens In 1 Letter like a person, on PC and phone, turns the track on that way, runs the three laps (a one-page letter, a
// report of about 50 pages, one of about 300) and checks that every lap finishes without a script error, that the
// course is what it says (1, about 50 and about 300 pages), that nothing of the Word files is lost on opening or
// after saving, that the scoreboard fits the screen with its six measures per lap, that a time entered for another
// office gives a verdict and is kept, and that the person's own letter is still there, untouched, after the track.
// The times of this machine are printed and written to screens/track-<device>.json; a build machine is not a
// person's device, so only a lap that does not finish fails the check, not a slow one.
// Run after `npm run build`:
//   node scripts/check-track.mjs
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const PORT = Number(process.env.PORT) || 4236;
const OUT = process.env.OUT || 'screens';
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true });
const url = `http://localhost:${PORT}/`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ } await new Promise(r => setTimeout(r, 500)); }

const course = JSON.parse(readFileSync('public/track/letter/course.json', 'utf8'));
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const problems = [], passed = [];
const check = (ok, what) => (ok ? passed : problems).push(what);
const H = '.module-host:not([hidden])';
const BODY = `${H} .sheet .ProseMirror.body-text`;
const PAGES = { everyday: [1, 1], heavy: [40, 60], extreme: [250, 350] };
mkdirSync(OUT, { recursive: true });

try {
  for (const [name, viewport, mobile] of [['PC', { width: 1440, height: 900 }, false], ['Phone', { width: 390, height: 844 }, true]]) {
    // The PC in the light theme, the phone in the dark one: the scoreboard is looked at in both.
    const ctx = await browser.newContext({ viewport, locale: 'en-US', isMobile: mobile, hasTouch: mobile, acceptDownloads: true, colorScheme: mobile ? 'dark' : 'light' });
    const page = await ctx.newPage();
    page.on('pageerror', e => problems.push(`${name}: script error: ${e.message}`));
    await page.addInitScript(() => { if (!sessionStorage.getItem('set')) { localStorage.setItem('oi1:language', 'en'); sessionStorage.setItem('set', '1'); } });
    await page.goto(url);
    await page.locator('.slab:has-text("In 1 Letter")').first().click();
    await page.locator(BODY).first().waitFor({ timeout: 20000 });
    await page.waitForTimeout(800);
    await page.locator(BODY).first().click();
    await page.keyboard.type('My own letter stays as it is.');

    // The track is Martin's own tool (2026-12-15: "just visible for me"): a person who installs Office In 1 sees no
    // Test track button, and a plain click on the word count opens the word count as before.
    const viewTab = page.locator(`${H} .ribbon-tabs [role=tab]`, { hasText: /^View$/ }).first();
    const button = page.locator(`${H} .ribbon button[title="Test track"]`).first();
    const track = page.locator('.track');
    await viewTab.click();
    check(await button.count() === 0 && await track.count() === 0, `${name}: the Test track button is not shown until the track is turned on`);
    const count = page.locator(`${H} footer.status .status-btn`).first();
    await count.click();
    await page.waitForTimeout(400);
    check(await track.count() === 0 && await button.count() === 0, `${name}: a plain click on the word count does not turn the track on`);
    await page.keyboard.press('Escape');
    // Holding the word count for three seconds turns it on, on this device, and opens the start line.
    // On the phone it is a real finger: a long press there also asks the browser for its menu, which must not stop the hold.
    const box = await count.boundingBox();
    const at = { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
    const finger = mobile ? await ctx.newCDPSession(page) : null;
    if (finger) await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] });
    else { await page.mouse.move(at.x, at.y); await page.mouse.down(); }
    await page.waitForTimeout(1500);
    check(await track.count() === 0, `${name}: holding the word count for less than three seconds does nothing`);
    await page.waitForTimeout(1900);
    if (finger) await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    else await page.mouse.up();
    await track.waitFor({ timeout: 15000 });
    check(true, `${name}: holding the word count for three seconds opens the track`);
    check(await page.locator('.track-course li').count() === 3, `${name}: the start line lists the three files of the course`);
    await page.waitForFunction(() => !document.querySelector('.track-go')?.disabled, null, { timeout: 15000 });
    await page.screenshot({ path: `${OUT}/track-${name}-start.png` });

    // The three laps, driven for real.
    await page.locator('.track-go').click();
    await page.locator('.track-bay .letter .ProseMirror').first().waitFor({ timeout: 30000 });
    check(true, `${name}: the real In 1 Letter is driven in the bay`);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/track-${name}-lap.png` });
    await page.locator('.track-main.track-board').waitFor({ timeout: 420000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/track-${name}-board.png`, fullPage: false });

    const store = await page.evaluate(() => JSON.parse(localStorage.getItem('oi1:track:letter') ?? 'null'));
    const run = store?.runs?.[0];
    check(run?.laps?.length === 3, `${name}: the run kept on the device has three laps (${run?.laps?.length ?? 0})`);
    writeFileSync(`${OUT}/track-${name}.json`, JSON.stringify(run ?? null, null, 1));
    for (const lap of run?.laps ?? []) {
      const n = `${name} ${lap.level}`;
      check(lap.done, `${n}: the lap finishes${lap.done ? '' : ` (${lap.reason}: ${lap.errors.join('; ')})`}`);
      if (!lap.done) continue;
      check(lap.errors.length === 0, `${n}: no script error during the lap${lap.errors.length ? `: ${lap.errors.join('; ')}` : ''}`);
      const [lo, hi] = PAGES[lap.level];
      // A phone shows the letter as one flowing page (web layout), so pages are counted on the PC.
      if (!mobile) check(lap.pages >= lo && lap.pages <= hi, `${n}: the file is ${lo === hi ? `${lo} page` : `${lo} to ${hi} pages`} long (${lap.pages})`);
      check(lap.fidelityOpen === 100, `${n}: everything in the Word file is there on opening (${lap.fidelityOpen} %${lap.lost?.length ? `: ${lap.lost.join(', ')}` : ''})`);
      check(lap.fidelitySave === 100, `${n}: everything is still there after saving as Word (${lap.fidelitySave} %${lap.lost?.length ? `: ${lap.lost.join(', ')}` : ''})`);
      check([lap.open, lap.typing, lap.save].every(v => typeof v === 'number' && v > 0) && lap.scroll >= 0 && lap.scroll <= 100, `${n}: opening, typing, scrolling and saving are measured`);
      console.log(`  ${n}: ${lap.pages ?? '–'} p. · open ${Math.round(lap.open)} ms · typing ${Math.round(lap.typing)} ms · smooth frames ${Math.round(lap.scroll)} % (${lap.fps} fps) · save ${Math.round(lap.save)} ms · kept ${lap.fidelityOpen} % / ${lap.fidelitySave} %`);
    }
    check(course.files.every(f => run?.laps?.some(l => l.level === f.id)), `${name}: every file of the course was driven`);

    // The scoreboard: a score, three laps with six measures each, inside the screen.
    const score = Number(await page.locator('.track-dial b').first().textContent());
    check(score >= 0 && score <= 100, `${name}: the scoreboard shows a score out of 100 (${score})`);
    console.log(`  ${name}: score ${score}/100`);
    check(await page.locator('.track-lap').count() === 3, `${name}: the scoreboard has a card per lap`);
    check(await page.locator('.track-lap tr[data-measure]').count() === 18, `${name}: each lap shows its six measures with the best line`);
    const wide = await page.evaluate(() => { const m = document.querySelector('.track-main'); return m.scrollWidth - m.clientWidth; });
    check(wide <= 1, `${name}: the scoreboard fits the width of the screen (${wide}px over)`);
    const cut = await page.evaluate(() => [...document.querySelectorAll('.track-top, .track-total, .track-lap, .track-rivals, .track-actions')].filter(el => { const r = el.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; }).length);
    check(cut === 0, `${name}: no part of the scoreboard is cut on the sides`);

    // Against Microsoft 365 and the others: a time entered by hand gives a verdict and is kept.
    const first = page.locator('.track-rival-row[data-level="everyday"] .track-seconds input').first();
    await first.scrollIntoViewIfNeeded();
    await first.fill('30');
    const verdict = await page.locator('.track-rival-row[data-level="everyday"] .track-vs').first().textContent();
    check(/faster|slower/.test(verdict ?? ''), `${name}: a time entered for Microsoft Word gives a verdict (“${verdict}”)`);
    const link = await page.locator('.track-rival-row[data-level="heavy"] a[download]').first().getAttribute('href');
    check(!!link && (await page.request.get(link)).ok(), `${name}: the course files can be downloaded to open them in another office`);
    await page.screenshot({ path: `${OUT}/track-${name}-rivals.png` });

    // Closing gives the person's letter back as it was, and the run is still there the next time.
    await page.locator('.track-actions button', { hasText: /^Close$/ }).click();
    check(await track.count() === 0, `${name}: Close closes the track`);
    const mine = await page.locator(BODY).first().textContent();
    check(mine === 'My own letter stays as it is.', `${name}: the person's own letter is untouched after the track (“${(mine ?? '').slice(0, 40)}”)`);
    await page.locator(`${H} .ribbon-tabs [role=tab]`, { hasText: /^View$/ }).first().click(); // typing in the letter brings a phone's ribbon back to Home
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await page.locator('.track-main.track-board').waitFor({ timeout: 15000 });
    check(await page.locator('.track-rival-row[data-level="everyday"] .track-seconds input').first().inputValue() === '30', `${name}: the other office's time is kept on the device`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    check(await track.count() === 0, `${name}: Escape closes the track`);
    // Turned on, the button stays after the app is opened again; "Hide" takes it away again.
    await page.reload();
    await page.waitForTimeout(1500);
    // The app comes back on the tab that was open; if it comes back on the home screen, In 1 Letter is opened again.
    if (!(await page.locator(BODY).first().isVisible().catch(() => false))) await page.locator('.slab:has-text("In 1 Letter")').first().click();
    await page.locator(BODY).first().waitFor({ timeout: 20000 });
    await page.waitForTimeout(800);
    await viewTab.click();
    check(await button.count() === 1, `${name}: once turned on, the Test track button is still there when the app is opened again`);
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await page.locator('.track-owner button').first().click();
    await page.waitForTimeout(300);
    check(await track.count() === 0 && await button.count() === 0, `${name}: “Hide In 1 Track on this device” closes the track and takes its button away`);
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-server.pid); } catch { /* already gone */ }
}

console.log(`In 1 Track: ${passed.length} checks passed, ${problems.length} problem${problems.length === 1 ? '' : 's'}`);
for (const p of problems) console.log(`  ✗ ${p}`);
process.exit(problems.length ? 1 : 0);
