// Makes the icons of the apps that install alone (public/apps/<id>/icon-192.png, icon-512.png, icon-maskable-512.png).
// Same gold crest as Office In 1 (public/icons/icon.svg: ring, studs, dark disc), so the family shows; inside, the app's
// own tile in its color code with its letter (like the W of Word), in the suite's display font (Playfair Display).
// Run by hand when an app is added or its color changes:  node scripts/app-icons.mjs   (needs Playwright's Chromium).
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { readApps } from './app-pwas.mjs';

const root = new URL('..', import.meta.url).pathname;
const require = createRequire(join(root, 'package.json'));
const { chromium } = require('playwright');
const font = readFileSync(join(root, 'node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2')).toString('base64');
const crest = readFileSync(join(root, 'public/icons/icon.svg'), 'utf8');

const mix = (hex, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');

function appSvg(app, maskable) {
  const light = mix(app.code, 255, 0.22), dark = mix(app.code, 0, 0.35);
  const size = app.badge.length > 1 ? 132 : 176;
  let svg = crest
    .replace(/fill="#6a4fd6"/g, `fill="${app.code}"`)
    .replace(/<g fill="url\(#gold\)" filter="url\(#bevel\)">[\s\S]*?<\/g>\s*<path d="M29\d 2\d\dl26-18v76"[^>]*\/>/,
      `<linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${app.code}"/><stop offset="1" stop-color="${dark}"/></linearGradient>` +
      `<rect x="146" y="146" width="220" height="220" rx="40" fill="url(#tile)" filter="url(#bevel)"/>` +
      `<rect x="146.5" y="146.5" width="219" height="219" rx="39.5" fill="none" stroke="url(#gold)" stroke-width="3" opacity=".9"/>` +
      `<text x="256" y="256" dy=".35em" text-anchor="middle" font-family="P" font-weight="700" font-size="${size}" fill="#fff8e6" style="filter:drop-shadow(0 3px 3px rgba(0,0,0,.45))">${app.badge}</text>`);
  if (svg === crest) throw new Error('icon.svg changed shape: update app-icons.mjs');
  if (maskable) svg = svg.replace('<rect width="512" height="512" rx="112" fill="url(#bgv)"/><g transform="translate(256 256) scale(0.94)',
    '<rect width="512" height="512" fill="url(#bgv)"/><g transform="translate(256 256) scale(0.74)');
  return svg;
}

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const app of readApps()) {
  const dir = join(root, 'public/apps', app.id);
  mkdirSync(dir, { recursive: true });
  for (const [file, px, maskable] of [['icon-512.png', 512, false], ['icon-192.png', 192, false], ['icon-maskable-512.png', 512, true]]) {
    await page.setViewportSize({ width: px, height: px });
    await page.setContent(`<style>@font-face{font-family:P;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:400 900}
      html,body{margin:0;background:transparent}svg{display:block;width:${px}px;height:${px}px}</style>${appSvg(app, maskable)}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(dir, file), omitBackground: true });
  }
  console.log(app.id);
}
await browser.close();
