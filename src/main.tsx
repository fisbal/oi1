import { createRoot } from 'react-dom/client';
import App from './shell/App';
import './shell/shell.css';
import { startRibbonMin } from './ui/ribbonMin';
import { startCapsuleTips } from './ui/tips';
import { watchStaleBuild } from './shell/staleBuild';
import { installNetGuard } from './shell/confidential/netGuard';
import { startConfidential } from './shell/confidential/session';
import { ConfidentialGate } from './shell/confidential/Confidential';
import { getLanguage, loadLanguage } from './shell/i18n';

// Confidential mode's network guard goes in first, before anything can send (see confidential/netGuard.ts).
installNetGuard();
startConfidential();

// A page left open across a new release reloads onto it instead of failing (see staleBuild.ts).
watchStaleBuild();

// iPhones and iPads zoom into any text box with small text when it is tapped, and stay zoomed in, so the app
// no longer fits the screen. A maximum scale stops that there (iOS still lets people pinch to zoom); other
// phones keep the plain viewport so pinch zoom works everywhere.
const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (iOS) document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover');

// A "#run=…" link (the QR code in In 1 Code+) shows only the project it carries.
if (location.hash.startsWith('#run=')) void import('./modules/code/runner').then(m => m.startRunner(location.hash.slice(5)));
// The interface language is loaded first (English is built in), so the first screen is already in it.
// If it cannot be loaded (offline before it was ever kept), the app still opens, in English.
else void loadLanguage(getLanguage()).catch(() => {}).then(() =>
  createRoot(document.getElementById('root')!).render(<ConfidentialGate><App /></ConfidentialGate>));

startRibbonMin();
startCapsuleTips();

// On short screens (and when the ribbon is folded) the ribbon shows only its tabs (see kit.css): a tap on a tab opens its buttons, a tap on the work closes them.
// Done here once for every app; Safari does not focus buttons when they are tapped, so :focus-within alone is not enough.
document.addEventListener('pointerdown', e => {
  const el = e.target as Element;
  const ribbon = el.closest?.('.ribbon');
  for (const r of document.querySelectorAll('.ribbon.open')) if (r !== ribbon) r.classList.remove('open');
  if (ribbon && el.closest('.ribbon-tabs [role=tab]')) ribbon.classList.add('open');
}, true);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js');
}
