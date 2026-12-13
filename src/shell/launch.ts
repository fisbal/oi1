// Office In 1 as the place files open by themselves (critical review 2026-12-13, top recommendation):
//  - double-click a Word, Excel or PowerPoint file in Windows (or "Open with" on Mac/ChromeOS): the installed app
//    receives it through the File Handling API (manifest "file_handlers" + window.launchQueue);
//  - "Share" a file from another app on an Android phone: the service worker receives it (manifest "share_target",
//    public/sw.js keeps it in the 'oi1-share' cache) and the app opens it here;
//  - taskbar / home-screen shortcuts ("New letter"…) open with ?new=<app id>.
// Sources: Microsoft Edge "Handle files in Progressive Web Apps"; Chrome for Developers "File Handling" and
// "Web Share Target"; MDN file_handlers, share_target, shortcuts.

import type { OpenedFile } from './contract';
import { wrapFile } from './files';

export const SHARE_CACHE = 'oi1-share';

interface LaunchParams { files?: FileSystemFileHandle[] }
type LaunchWindow = Window & { launchQueue?: { setConsumer(fn: (p: LaunchParams) => void): void } };

/** Hooks the three ways in once, when the app starts. */
export function startLaunch(open: (file: OpenedFile) => void, newApp: (moduleId: string) => void): void {
  (window as LaunchWindow).launchQueue?.setConsumer(params => {
    for (const handle of params.files ?? []) {
      // The handle comes along, so Save writes back to the very file that was double-clicked.
      void handle.getFile().then(f => open(wrapFile(f, handle)), () => {});
    }
  });
  const url = new URL(location.href);
  const app = url.searchParams.get('new');
  const shared = url.searchParams.has('shared');
  if (!app && !shared) return;
  // The address goes back to the plain one, so a reload does not open the same thing twice.
  url.searchParams.delete('new');
  url.searchParams.delete('shared');
  history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  if (app && /^[a-z]+$/.test(app)) newApp(app);
  if (shared) void takeShared().then(files => files.forEach(open));
}

/** The files another app shared, once (the service worker kept them); the cache is emptied after. */
export async function takeShared(): Promise<OpenedFile[]> {
  if (!('caches' in window)) return [];
  const cache = await caches.open(SHARE_CACHE);
  const out: OpenedFile[] = [];
  for (const req of await cache.keys()) {
    const res = await cache.match(req);
    if (res) {
      const name = decodeURIComponent(res.headers.get('x-oi1-name') ?? 'file');
      out.push(wrapFile(await res.blob(), undefined, name));
    }
    await cache.delete(req);
  }
  return out;
}
