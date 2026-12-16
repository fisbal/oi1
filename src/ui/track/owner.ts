// In 1 Track is Martin's own tool (Martin, 2026-12-15: "just visible for me"): nobody sees it until it is turned on, on
// that device. In an app with a track, pressing and holding the word count for three seconds turns it on and opens it;
// from then on its button is in the ribbon on that device. "Hide In 1 Track on this device", in the track, turns it off.

import { useEffect, useState } from 'react';

const KEY = 'oi1:track:on';
const CHANGED = 'oi1:track:changed';
/** How long the word count is held to turn the track on: long enough that nobody does it by accident. */
export const TRACK_HOLD_MS = 3000;

export function trackOn(): boolean {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

export function setTrackOn(on: boolean): void {
  try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* storage is closed: the track stays hidden */ }
  window.dispatchEvent(new Event(CHANGED));
}

/** True while the track is turned on on this device; follows the change at once, in every open tab of the app. */
export function useTrackOn(): boolean {
  const [on, setOn] = useState(trackOn);
  useEffect(() => {
    const sync = () => setOn(trackOn());
    window.addEventListener(CHANGED, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(CHANGED, sync); window.removeEventListener('storage', sync); };
  }, []);
  return on;
}

/**
 * The handlers of a button that also answers to a long hold: `held` runs after TRACK_HOLD_MS, and the click that
 * follows the release is swallowed, so the button's own action does not run as well.
 */
export function holdToOpen(held: () => void) {
  let timer = 0, fired = false;
  const stop = () => { window.clearTimeout(timer); timer = 0; };
  return {
    onPointerDown: () => { fired = false; stop(); timer = window.setTimeout(() => { fired = true; timer = 0; held(); }, TRACK_HOLD_MS); },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    /** A phone opens a menu on a long press: not while the hold is being counted or has just fired. */
    onContextMenu: (e: { preventDefault(): void }) => { if (timer || fired) e.preventDefault(); },
    /** True when the click comes from the release of a hold that fired. */
    swallow: () => { const was = fired; fired = false; return was; },
  };
}
