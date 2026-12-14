// Makes the FILE icons (what Windows Explorer shows on a .xlsx, .docx, .pptx… that opens with Office In 1), one per app
// that opens files: public/apps/<id>/file-48.png, file-256.png, file-512.png.
// Martin 2026-12-14 ("icone est tout petit"): without them Edge registers the file types with an empty Logo and Windows
// draws the tiny 44 px app tile on a blank page. With file_handlers[].icons the OS can show a real file-type icon
// (Chrome for Developers "File Handling": "icons ... a special icon related to the use of that file type").
// Look: a page with a folded gold corner (a document, like Word's and Excel's file icons) on the suite's dark ground,
// the app's own tile (color code + letter, same as scripts/app-icons.mjs) filling most of it. Square, fills the frame.
// Run by hand when an app is added or its color changes:  node scripts/file-icons.mjs   (needs Playwright's Chromium).
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { readApps, fileHandlers } from './app-pwas.mjs';

const root = new URL('..', import.meta.url).pathname;
const require = createRequire(join(root, 'package.json'));
const { chromium } = require('playwright');
const font = readFileSync(join(root, 'node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2')).toString('base64');
const crest = readFileSync(join(root, 'public/icons/icon.svg'), 'utf8');
const defs = /<defs>[\s\S]*?<\/defs>/.exec(crest)[0]; // gold gradients + bevel, shared with the app icons

const mix = (hex, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');

export function fileSvg(app) {
  const light = mix(app.code, 255, 0.22), dark = mix(app.code, 0, 0.35);
  const size = app.badge.length > 1 ? 150 : 200;
  // Page 72..440 wide, 24..488 high (fills the height, like Windows file icons); corner fold 96 px.
  const page = 'M104 24H344L440 120V456Q440 488 408 488H104Q72 488 72 456V56Q72 24 104 24Z';
  const lines = [0, 1, 2, 3].map(i => `<rect x="112" y="${64 + i * 26}" width="${i % 2 ? 150 : 196}" height="9" rx="4.5" fill="url(#goldRing)" opacity=".35"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${defs}
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22201a"/><stop offset="1" stop-color="#0b0a08"/></linearGradient>
    <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${app.code}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
    <path d="${page}" fill="url(#paper)"/>
    <path d="${page}" fill="none" stroke="url(#goldRing)" stroke-width="12" stroke-linejoin="round" filter="url(#bevel)"/>
    <path d="M344 24V96Q344 120 368 120H440Z" fill="url(#goldRing)" filter="url(#bevel)"/>
    ${lines}
    <rect x="112" y="200" width="248" height="248" rx="44" fill="url(#tile)" filter="url(#bevel)"/>
    <rect x="112.5" y="200.5" width="247" height="247" rx="43.5" fill="none" stroke="url(#gold)" stroke-width="4" opacity=".95"/>
    <text x="236" y="324" dy=".35em" text-anchor="middle" font-family="P" font-weight="700" font-size="${size}" fill="#fff8e6" style="filter:drop-shadow(0 4px 4px rgba(0,0,0,.5))">${app.badge}</text>
  </svg>`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const app of readApps().filter(a => fileHandlers(a).length)) {
    const dir = join(root, 'public/apps', app.id);
    mkdirSync(dir, { recursive: true });
    for (const px of [512, 256, 48]) {
      await page.setViewportSize({ width: px, height: px });
      await page.setContent(`<style>@font-face{font-family:P;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:400 900}
        html,body{margin:0;background:transparent}svg{display:block;width:${px}px;height:${px}px}</style>${fileSvg(app)}`);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: join(dir, `file-${px}.png`), omitBackground: true });
    }
    console.log(app.id);
  }
  await browser.close();
}
