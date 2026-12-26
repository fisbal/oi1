// Checks the welcome video of In 1 Suite (Martin, 2026-12-26: a general tuto that presents In 1 Suite, what Letter and
// Class are, how they work together, the advantages; "a video") like a person would, on a Windows PC, a Mac, a tablet
// and a phone, each held both ways, in English and French:
//  - it opens by itself the first time In 1 Suite starts, and never again after that;
//  - it plays by itself: the first scene moves on to the next one, the bar of the scene grows, Pause stops it;
//  - every scene (5) fits in the screen: nothing sticks out sideways, no two texts overlap, the caption that plays is
//    in sight, the controls are inside the screen and big enough for a finger;
//  - brand names stay whole and are marked so no translator touches them;
//  - Back, Next and a swipe change scene; Close and Escape close it;
//  - the "Welcome tour" button in the apps window and on the home screen plays it again;
//  - a tap on an app in scene 2 opens that app; the last scene's buttons open In 1 Letter and In 1 Class;
//  - people who ask for less motion get every scene still, with all its text, and no autoplay.
// Saves pictures of every scene. Run after `npm run build`:   node scripts/check-welcome.mjs
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const PORT = Number(process.env.PORT) || 4250;
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true });
const url = `http://localhost:${PORT}/`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ } await new Promise(r => setTimeout(r, 500)); }
const SHOTS = process.env.SHOTS || 'welcome-shots';
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const problems = [], passed = [];
const check = (ok, what) => (ok ? passed : problems).push(what);

const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';
const WIN_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const DEVICES = [
  { name: 'Windows PC', viewport: { width: 1366, height: 768 }, ua: WIN_UA },
  { name: 'Mac', viewport: { width: 1440, height: 900 }, ua: MAC_UA },
  { name: 'tablet', viewport: { width: 820, height: 1180 }, mobile: true },
  { name: 'tablet sideways', viewport: { width: 1180, height: 820 }, mobile: true },
  { name: 'phone', viewport: { width: 390, height: 844 }, mobile: true },
  { name: 'phone sideways', viewport: { width: 844, height: 390 }, mobile: true },
];
const BRANDS = ['In 1 Suite', 'In 1 Letter', 'In 1 Class', 'In 1 Stage', 'In 1 Code+', 'In 1 ProDFos', 'In 1 Assistant', 'In 1 Notes', 'In 1 Plan', 'In 1 Mail', 'In 1 Draw', 'In 1 Form', 'In 1 Image'];
const D = '.welcome-tour[open]';

// The layout runs go 4 times faster with the voice off; the pace and the voice have their own checks below.
async function start(device, lang, { seen = false, reduced = false, voice = false, speed = 4, args } = {}) {
  const ctx = await browser.newContext({
    viewport: device.viewport, isMobile: !!device.mobile, hasTouch: !!device.mobile, userAgent: device.ua,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => problems.push(`${device.name} ${lang}: script error: ${e.message}`));
  await page.addInitScript(([l, s, v, sp]) => {
    if (sessionStorage.getItem('set')) return;
    sessionStorage.setItem('set', '1');
    localStorage.setItem('oi1:language', l);
    localStorage.setItem('oi1:welcome:test', '1');
    if (!v) localStorage.setItem('oi1:welcome:voice', '0');
    if (sp !== 1) localStorage.setItem('oi1:welcome:speed', String(sp));
    if (s) localStorage.setItem('oi1:welcome:seen', '1');
  }, [lang, seen, voice, speed]);
  await page.goto(url);
  return { ctx, page };
}

/** What is wrong with the scene on screen: overflow, overlapping texts, things outside the screen, small targets. */
const layoutProblems = page => page.evaluate(() => {
  const out = [];
  const vw = innerWidth, vh = innerHeight;
  const d = document.querySelector('.welcome-tour[open]');
  const r = d.getBoundingClientRect();
  if (r.left < -1 || r.top < -1 || r.right > vw + 1 || r.bottom > vh + 1) out.push(`the window goes out of the screen (${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)})`);
  const stage = d.querySelector('.wt-stage');
  if (stage.scrollWidth > stage.clientWidth + 1) out.push(`the scene sticks out sideways (${stage.scrollWidth} > ${stage.clientWidth})`);
  const sr = stage.getBoundingClientRect();
  // Texts that must never overlap one another.
  const els = [...d.querySelectorAll('.wt-stage h2, .wt-lead, .wt-caption, .wt-points li, .wt-why li, .wt-chip, .wt-app span, .wt-actions button, .wt-controls button, .wt-count, .wt-send, .wt-chain')]
    .filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).display !== 'none'; });
  // A text scrolled out of the scene is hidden by it, not on top of anything: only the part in sight counts.
  const visible = (e, b) => {
    if (!stage.contains(e)) return b;
    const top = Math.max(b.top, sr.top), bottom = Math.min(b.bottom, sr.bottom);
    return bottom - top > 2 ? { left: b.left, right: b.right, top, bottom } : null;
  };
  const boxes = els.map(e => [e, visible(e, e.getBoundingClientRect())]).filter(([, b]) => b);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, A] = boxes[i], [b, B] = boxes[j];
    if (a.contains(b) || b.contains(a)) continue;
    const w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
    if (w > 2 && h > 2) out.push(`"${a.textContent.trim().slice(0, 30)}" overlaps "${b.textContent.trim().slice(0, 30)}"`);
  }
  // Every text is whole: nothing cut by its own box.
  for (const [e] of boxes) if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== 'ellipsis') out.push(`"${e.textContent.trim().slice(0, 30)}" is cut`);
  // What plays now is in sight inside the scene.
  for (const e of d.querySelectorAll('.wt-caption, .wt-points li.on, .wt-app.on')) {
    const b = e.getBoundingClientRect();
    if (b.top < sr.top - 1 || b.bottom > sr.bottom + 1) out.push(`"${e.textContent.trim().slice(0, 30)}" plays out of sight`);
  }
  // Controls inside the screen, big enough for a finger.
  for (const e of d.querySelectorAll('.wt-controls button, .wt-x')) {
    const b = e.getBoundingClientRect();
    if (b.bottom > vh + 1 || b.right > vw + 1 || b.left < -1) out.push(`the button "${e.textContent.trim() || e.getAttribute('aria-label')}" is out of the screen`);
    if (b.height < 40 || b.width < 40) out.push(`the button "${e.textContent.trim() || e.getAttribute('aria-label')}" is too small (${Math.round(b.width)}x${Math.round(b.height)})`);
  }
  return out;
});

const sceneOf = page => page.locator(`${D} .wt-stage`).getAttribute('data-scene');

try {
  for (const device of DEVICES) {
    for (const lang of ['en', 'fr']) {
      const name = `${device.name} ${lang.toUpperCase()}`;
      const { ctx, page } = await start(device, lang);
      const opened = await page.waitForSelector(D, { timeout: 8000 }).then(() => true, () => false);
      check(opened, `${name}: the welcome video opens by itself at the first start`);
      if (!opened) { await ctx.close(); continue; }

      // It plays: the bar grows, then the first scene moves on by itself (PC and phone only, to keep the check short).
      if (device.name === 'Windows PC' || device.name === 'phone') {
        await page.waitForTimeout(1500);
        const p1 = Number(await page.locator(`${D} .wt-fill`).evaluate(e => getComputedStyle(e).getPropertyValue('--p') || '0'));
        check(p1 > 0.05 && p1 < 0.9, `${name}: the bar of the first scene grows while it plays (${p1.toFixed(2)})`);
        await page.waitForFunction(() => document.querySelector('.welcome-tour[open] .wt-stage')?.getAttribute('data-scene') === 'apps', null, { timeout: 9000 }).catch(() => {});
        check(await sceneOf(page) === 'apps', `${name}: the first scene moves on by itself to the apps`);
        // Pause stops the clock and the animations.
        await page.locator(`${D} .wt-play`).click();
        const a = await page.locator(`${D} .wt-fill`).evaluate(e => getComputedStyle(e).getPropertyValue('--p'));
        await page.waitForTimeout(1200);
        const b = await page.locator(`${D} .wt-fill`).evaluate(e => getComputedStyle(e).getPropertyValue('--p'));
        check(a === b && await page.locator(`${D}.paused`).count() === 1, `${name}: Pause stops it`);
        await page.locator(`${D} .wt-play`).click();
        check(await page.locator(`${D}.paused`).count() === 0, `${name}: Play goes on`);
        await page.locator(`${D} button:has-text("${lang === 'fr' ? 'Retour' : 'Back'}")`).click();
      }
      // From here it is paused, and played on only until the moment each layout is checked.
      if (await page.locator(`${D}.paused`).count() === 0) await page.locator(`${D} .wt-play`).click();
      const playUntil = async (fn, arg) => {
        await page.locator(`${D} .wt-play`).click();
        const ok = await page.waitForFunction(fn, arg, { timeout: 30000 }).then(() => true, () => false);
        await page.locator(`${D} .wt-play`).click();
        await page.waitForTimeout(900); // the animations of that sentence end
        return ok;
      };

      // Every scene, a few moments into it, fits the screen.
      for (let s = 0; s < 5; s++) {
        const id = await sceneOf(page);
        // The moments checked in each scene: its start, then sentences further on (each played to, then paused).
        const moments = {
          hello: [null],
          apps: [null, ['.wt-app.on', 1], ['.wt-app.on', 7], ['.wt-app.on', 12]],
          together: [null, ['.wt-points li.on', 2], ['.wt-points li.on', 5]],
          why: [null, ['.wt-why li.in', 3], ['.wt-why li.in', 6]],
          start: [null],
        }[id];
        for (const m of moments) {
          if (m) {
            const reached = await playUntil(([sel, n, scene]) => {
              const d = document.querySelector('.welcome-tour[open]');
              if (d?.querySelector('.wt-stage')?.getAttribute('data-scene') !== scene) return true;
              const all = [...d.querySelectorAll(sel.replace('.on', '').replace('.in', ''))];
              const at = all.findIndex(e => e.matches(sel.split(' ').pop()));
              return sel.endsWith('.in') ? d.querySelectorAll(sel).length >= n : at === n - 1;
            }, [...m, id]);
            check(reached && await sceneOf(page) === id, `${name}: scene ${s + 1} (${id}) plays on to ${m[0]} ${m[1]}`);
          } else await page.waitForTimeout(1200);
          const bad = await layoutProblems(page);
          check(!bad.length, `${name}: scene ${s + 1} (${id})${m ? ` at ${m[0]} ${m[1]}` : ''} fits the screen${bad.length ? `: ${bad.slice(0, 4).join('; ')}` : ''}`);
        }
        if (id === 'together') check(await page.locator(`${D} .wt-demo.changed`).count() === 1, `${name}: the changed number goes from In 1 Class to the letter`);
        await page.screenshot({ path: `${SHOTS}/${device.name.replace(/ /g, '-')}-${lang}-${s + 1}.png` });
        // Brand names: whole and never translated.
        const brands = await page.locator(`${D} .wt-brand`).evaluateAll(es => es.map(e => [e.textContent, e.getAttribute('translate'), e.classList.contains('notranslate')]));
        const off = brands.filter(([txt, tr, nt]) => !BRANDS.includes(txt) || tr !== 'no' || !nt);
        check(!off.length, `${name}: scene ${s + 1} keeps brand names whole and untranslated${off.length ? `: ${off.map(x => x[0]).join(', ')}` : ''}`);
        if (s < 4) {
          if (device.mobile && s === 1) {
            // A swipe to the left goes to the next scene, like a video on a phone.
            const box = await page.locator(`${D} .wt-stage`).boundingBox();
            const y = box.y + box.height / 2;
            await page.evaluate(([x0, x1, yy]) => {
              const d = document.querySelector('.welcome-tour[open]');
              const tp = x => new Touch({ identifier: 1, target: d, clientX: x, clientY: yy });
              d.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [tp(x0)], changedTouches: [tp(x0)] }));
              d.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [tp(x1)] }));
            }, [box.x + box.width * 0.8, box.x + box.width * 0.2, y]);
            await page.waitForTimeout(250);
            check(await sceneOf(page) === 'together', `${name}: a swipe goes to the next scene`);
          } else {
            const before = await sceneOf(page);
            await page.locator(`${D} .wt-controls .gold-pill`).click();
            await page.waitForTimeout(250);
            check(await sceneOf(page) !== before, `${name}: Next goes to scene ${s + 2}`);
          }
        }
      }
      check(await page.locator(`${D} .wt-actions button`).count() === 3, `${name}: the last scene offers a new letter, a new sheet and a file`);

      // The last scene's button opens In 1 Class.
      await page.locator(`${D} .wt-actions button`).nth(1).click();
      await page.waitForTimeout(1200);
      check(await page.locator(D).count() === 0 && await page.locator('.tab[data-app="class"]').count() > 0,
        `${name}: "${lang === 'fr' ? 'Nouveau tableau' : 'New sheet'}" closes the video and opens In 1 Class`);

      // Never again by itself.
      await page.reload();
      await page.waitForTimeout(1500);
      check(await page.locator(D).count() === 0, `${name}: it does not open by itself a second time`);

      // The apps window plays it again, and a tap on an app in scene 2 opens it.
      await page.locator('.launcher-btn').click();
      const btn = page.locator('.launcher [data-testid="welcome-open"]');
      check(await btn.isVisible(), `${name}: the apps window has the "Welcome tour" button`);
      await btn.click();
      check(await page.waitForSelector(D, { timeout: 5000 }).then(() => true, () => false), `${name}: the button in the apps window plays it again`);
      check(await page.locator('.launcher').count() === 0, `${name}: the apps window closes behind it`);
      await page.locator(`${D} .wt-controls .gold-pill`).click();
      await page.waitForTimeout(500);
      await page.locator(`${D} .wt-app:has-text("Stage")`).click();
      await page.waitForTimeout(1200);
      check(await page.locator(D).count() === 0 && await page.locator('.tab[data-app="stage"]').count() > 0, `${name}: a tap on In 1 Stage in the video opens In 1 Stage`);

      // Escape closes it (keyboard devices).
      if (!device.mobile) {
        await page.locator('.launcher-btn').click();
        await page.locator('.launcher [data-testid="welcome-open"]').click();
        await page.waitForSelector(D);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        check(await page.locator(D).count() === 0, `${name}: Escape closes it`);
      }
      await ctx.close();

      // The home screen's button too, and the close button.
      const again = await start(device, lang, { seen: true });
      await again.page.waitForTimeout(1500);
      check(await again.page.locator(D).count() === 0, `${name}: once seen, a new start does not open it`);
      const homeBtn = again.page.locator('.home [data-testid="welcome-open"]');
      check(await homeBtn.isVisible(), `${name}: the home screen has the "Welcome tour" button`);
      await homeBtn.click();
      await again.page.waitForSelector(D);
      await again.page.locator(`${D} .wt-x`).click();
      await again.page.waitForTimeout(300);
      check(await again.page.locator(D).count() === 0, `${name}: the close button closes it`);
      await again.ctx.close();
    }
  }

  // Not too fast (Martin, 2026-12-26: "we need to read and understand"): at normal speed, without a voice, the first
  // scene stays at least as long as slow reading of its text (about 13 characters a second).
  {
    const { ctx, page } = await start(DEVICES[0], 'en', { speed: 1 });
    await page.waitForSelector(D, { timeout: 8000 });
    const chars = await page.locator(`${D} h2`).evaluate(h => h.textContent.length + h.parentElement.querySelector('.wt-lead').textContent.length);
    await page.waitForTimeout(Math.max(4000, chars * 75) - 1500);
    check(await sceneOf(page) === 'hello', `normal speed: the first scene leaves time to read its ${chars} characters`);
    await page.waitForFunction(() => document.querySelector('.welcome-tour[open] .wt-stage')?.getAttribute('data-scene') === 'apps', null, { timeout: 8000 }).catch(() => {});
    check(await sceneOf(page) === 'apps', 'normal speed: then it moves on by itself');
    await ctx.close();
  }

  // The narrator: a recorded female voice says each sentence; the video waits for her to finish, plus a breath.
  for (const [lang, voiced] of [['en', true], ['fr', true], ['es', true], ['pt', true], ['de', false]]) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    page.on('pageerror', e => problems.push(`voice ${lang}: script error: ${e.message}`));
    await page.addInitScript(l => {
      localStorage.setItem('oi1:language', l); localStorage.setItem('oi1:welcome:test', '1');
      // Records what plays, and lets it play without a tap (as an installed app usually can).
      window.__played = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { window.__played.push(this.src); return play.call(this).catch(() => {}); };
    }, lang);
    await page.goto(url);
    await page.waitForSelector(D, { timeout: 8000 });
    await page.waitForTimeout(1500);
    const played = await page.evaluate(() => window.__played);
    if (voiced) {
      check(played.length === 1 && /hello-0[^/]*\.mp3/.test(played[0]), `voice ${lang}: the narrator says the first sentence (${played.map(p => p.split('/').pop()).join(', ')})`);
      const clipMs = await page.evaluate(() => new Promise(r => { const a = new Audio(window.__played[0]); a.onloadedmetadata = () => r(a.duration * 1000); a.onerror = () => r(0); }));
      check(clipMs > 4000, `voice ${lang}: the first clip is a real recording (${Math.round(clipMs)} ms)`);
      await page.waitForTimeout(Math.max(0, clipMs - 3500));
      check(await sceneOf(page) === 'hello', `voice ${lang}: the video waits while she speaks`);
      await page.locator(`${D} [data-testid="welcome-voice"]`).click();
      check(await page.locator(`${D} [data-testid="welcome-voice"][aria-checked="false"]`).count() === 1, `voice ${lang}: the voice button turns her off`);
      await page.locator(`${D} .wt-controls .gold-pill`).click();
      await page.waitForTimeout(600);
      check((await page.evaluate(() => window.__played)).length === 1, `voice ${lang}: once off, she stays quiet`);
    } else {
      check(played.length === 0, `voice ${lang}: no recording is played for a language without one (the device's voice is used if it has one)`);
    }
    await ctx.close();
  }
  // A browser that waits for a tap before any sound: the video goes on, and a button offers the voice.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('oi1:language', 'en'); localStorage.setItem('oi1:welcome:test', '1');
      window.__tap = false; window.__played = 0;
      HTMLMediaElement.prototype.play = function () {
        if (!window.__tap) return Promise.reject(new DOMException('needs a tap', 'NotAllowedError'));
        window.__played++; return Promise.resolve();
      };
      addEventListener('pointerdown', () => { window.__tap = true; }, true);
    });
    await page.goto(url);
    await page.waitForSelector(D, { timeout: 8000 });
    const pill = page.locator(`${D} [data-testid="welcome-unmute"]`);
    check(await pill.waitFor({ timeout: 4000 }).then(() => true, () => false), 'blocked sound: a button offers to hear the voice');
    check(await page.locator(`${D}.paused`).count() === 0, 'blocked sound: the video still plays');
    if (await pill.count()) {
      const box = await pill.boundingBox();
      check(box && box.y + box.height < 844 && box.x >= 0 && box.x + box.width <= 390, 'blocked sound: the button is inside the phone screen');
      await pill.click();
      await page.waitForTimeout(400);
      check(await page.evaluate(() => window.__played) >= 1 && await pill.count() === 0, 'blocked sound: a tap on it starts the voice');
    }
    await ctx.close();
  }

  // Less motion: no autoplay, every scene still, with all its text.
  for (const device of [DEVICES[0], DEVICES[4]]) {
    const { ctx, page } = await start(device, 'en', { reduced: true });
    await page.waitForSelector(D, { timeout: 8000 });
    await page.waitForTimeout(8000);
    check(await sceneOf(page) === 'hello', `${device.name}, less motion: it does not play by itself`);
    await page.locator(`${D} .wt-controls .gold-pill`).click();
    check(await page.locator(`${D} .wt-desc-all li`).count() === 12, `${device.name}, less motion: scene 2 lists what all 12 apps do`);
    await page.locator(`${D} .wt-controls .gold-pill`).click();
    const shown = await page.locator(`${D} .wt-points li`).evaluateAll(es => es.filter(e => e.getBoundingClientRect().height > 0).length);
    check(shown === 5, `${device.name}, less motion: scene 3 shows its 5 points (${shown})`);
    const bad = await layoutProblems(page);
    check(!bad.length, `${device.name}, less motion: scene 3 fits${bad.length ? `: ${bad.slice(0, 3).join('; ')}` : ''}`);
    await ctx.close();
  }

  // Automated browsers without the test switch never see it, so no other check ever clicks on it.
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(url);
  await page.waitForTimeout(1500);
  check(await page.locator(D).count() === 0, 'other automated checks never get the welcome video by themselves');
  await ctx.close();
} finally {
  await browser.close();
  try { process.kill(-server.pid); } catch { /* already gone */ }
}

console.log(`${passed.length} checks passed`);
if (problems.length) { console.error(`${problems.length} problems:\n- ${problems.join('\n- ')}`); process.exit(1); }
