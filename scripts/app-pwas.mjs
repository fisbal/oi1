// After the build: each app of Office In 1 also becomes an app that installs alone (Martin, 2026-12-13: In 1 Letter,
// In 1 Class... separately in Windows "Open with", like Word and Excel). See src/shell/InstallApps.tsx.
// For every app in src/shell/modules.ts this writes dist/apps/<id>/:
//   index.html             the same page as Office In 1, with <base href="../../"> so its files, service worker and
//                          storage are Office In 1's own (one site, one set of documents), and its own manifest;
//   manifest.webmanifest   own id, name ("In 1 Letter", never translated: rule 15), icons and file_handlers.
// Icons come from public/apps/<id>/ (made by scripts/app-icons.mjs; PNG only, the letter needs its font). The main manifest is not touched (rule 14).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');

// Extensions an app opens from the system; files a browser or another app should keep (web pages, zips) stay out.
const SKIP = new Set(['.html', '.htm', '.zip']);
export const MIME = {
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.txt': 'text/plain', '.csv': 'text/csv', '.tsv': 'text/tab-separated-values', '.md': 'text/markdown',
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.jsx': 'text/javascript', '.ts': 'text/x-typescript', '.tsx': 'text/x-typescript',
  '.css': 'text/css', '.scss': 'text/x-scss', '.json': 'application/json', '.py': 'text/x-python', '.sql': 'application/sql',
  '.dart': 'application/dart', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif', '.bmp': 'image/bmp', '.eml': 'message/rfc822',
};

/** The apps, read from src/shell/modules.ts (one line each). */
export function readApps() {
  const src = readFileSync(join(root, 'src/shell/modules.ts'), 'utf8');
  return [...src.matchAll(/\{ id: '([a-z]+)', name: '([^']+)'.*?code: '(#[0-9A-Fa-f]{6})', badge: '([^']+)', extensions: \[([^\]]*)\], load: (null|\(\))/g)]
    .filter(m => m[6] !== 'null')
    .map(m => ({ id: m[1], name: m[2], code: m[3], badge: m[4], extensions: [...m[5].matchAll(/'([^']+)'/g)].map(x => x[1]) }));
}

export function fileHandlers(app) {
  const accept = {};
  for (const ext of app.extensions) {
    if (SKIP.has(ext)) continue;
    const type = MIME[ext] ?? `application/x-oi1-${ext.slice(1)}`;
    (accept[type] ??= []).push(ext);
  }
  // icons: the file-type icon Windows shows on these files (scripts/file-icons.mjs; Martin 2026-12-14 "icone est tout petit").
  const icons = [256, 512, 48].map(px => ({ src: `file-${px}.png`, sizes: `${px}x${px}`, type: 'image/png' }));
  return Object.keys(accept).length ? [{ action: './', accept, icons }] : [];
}

export function appManifest(app, main) {
  const handlers = fileHandlers(app);
  return {
    id: `/oi1/apps/${app.id}/`,
    name: app.name,
    short_name: app.name,
    description: `${app.name}, part of Office In 1.`,
    lang: main.lang, dir: main.dir,
    start_url: './', scope: './',
    display: main.display, display_override: main.display_override, orientation: main.orientation,
    background_color: main.background_color, theme_color: main.theme_color,
    categories: main.categories,
    prefer_related_applications: false,
    launch_handler: { client_mode: 'focus-existing' },
    ...(handlers.length ? { file_handlers: handlers } : {}),
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

export function appPage(html, app) {
  const out = html
    .replace(/<head>/, '<head>\n  <base href="../../">')
    .replace(/<link rel="manifest" href="[^"]*">/, `<link rel="manifest" href="apps/${app.id}/manifest.webmanifest">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${app.name}</title>`)
    .replace(/<link rel="(icon|apple-touch-icon)"([^>]*?)href="[^"]*"/g, (_m, rel, mid) => `<link rel="${rel}"${mid}href="apps/${app.id}/icon-192.png"`);
  if (!out.includes('<base href="../../">') || !out.includes(`apps/${app.id}/manifest.webmanifest`)) throw new Error(`app page ${app.id}: index.html changed shape`);
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const main = JSON.parse(readFileSync(join(dist, 'manifest.webmanifest'), 'utf8'));
  const apps = readApps();
  if (apps.length < 10) throw new Error(`only ${apps.length} apps read from modules.ts`);
  for (const app of apps) {
    const dir = join(dist, 'apps', app.id);
    mkdirSync(dir, { recursive: true });
    for (const icon of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', ...(fileHandlers(app).length ? ['file-48.png', 'file-256.png', 'file-512.png'] : [])])
      if (!existsSync(join(dir, icon))) throw new Error(`missing public/apps/${app.id}/${icon}: run node scripts/app-icons.mjs (file-*.png: scripts/file-icons.mjs)`);
    writeFileSync(join(dir, 'index.html'), appPage(html, app));
    writeFileSync(join(dir, 'manifest.webmanifest'), JSON.stringify(appManifest(app, main), null, 2) + '\n');
  }
  console.log(`app pages: ${apps.map(a => a.id).join(', ')}`);
}
