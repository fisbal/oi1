// Each app of Office In 1 can also be installed alone (Martin, 2026-12-13: in Windows "Open with" he could only pick
// "Office In 1" as one pack, not In 1 Letter or In 1 Class like Word and Excel in Microsoft 365).
// Windows lists ONE entry per installed web app (Chromium docs/windows_pwa_integration.md: one ProgID per install,
// named after the app), so each app gets its own small installable app on the same site: apps/<id>/ with its own
// manifest (id, name, icon, file_handlers), made at build by scripts/app-pwas.mjs. Same origin, so the same
// documents, settings and service worker as Office In 1. The Store package of Office In 1 does not change.
// Install: navigator.install() (Web Install API, Edge and Chrome 158+, Microsoft Edge blog 2026-12-10); elsewhere the
// app's page opens and the browser's own Install (address bar or menu) does it.

import { useState } from 'react';
import { modules } from './modules';
import { t } from './i18n';

type InstallNavigator = Navigator & { install?: (o: { manifest: string; manifestId: string }) => Promise<unknown> };

/** The address of an app's own installable page, from wherever Office In 1 runs (main page or an app page). */
export function appUrl(id: string, file = ''): string {
  return new URL(`apps/${id}/${file}`, document.baseURI).href;
}

/** Installs one app alone. 'done', 'cancel', or 'page' when the browser's own Install must finish it. */
export async function installApp(id: string): Promise<'done' | 'cancel' | 'page'> {
  const nav = navigator as InstallNavigator;
  if (typeof nav.install === 'function') {
    try {
      await nav.install({ manifest: appUrl(id, 'manifest.webmanifest'), manifestId: appUrl(id) });
      return 'done';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancel';
    }
  }
  window.open(appUrl(id), '_blank', 'noopener');
  return 'page';
}

export function InstallApps() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const ready = modules.filter(m => m.load);
  return (
    <span className="install-apps">
      <button type="button" className="glass-pill" aria-expanded={open} data-testid="install-apps" title={t('install.hint')}
        onClick={() => { setOpen(o => !o); setNote(''); }}>
        <span aria-hidden="true">⤓</span> <span>{t('install.apps')}</span>
      </button>
      {open && (
        <div className="install-apps-list" role="group" aria-label={t('install.apps')}>
          <p>{t('install.hint')}</p>
          <div>
            {ready.map(m => (
              <button key={m.id} type="button" className="glass-pill" data-app={m.id} translate="no"
                onClick={() => void installApp(m.id).then(r => setNote(r === 'done' ? t('install.done', { app: m.name }) : r === 'page' ? t('install.page') : ''))}>
                <img src={appUrl(m.id, 'icon-192.png')} alt="" width={20} height={20} />{m.name}
              </button>
            ))}
          </div>
          {note && <p role="status">{note}</p>}
        </div>
      )}
    </span>
  );
}
