// When an app's opening intro plays (Martin, 2026-12-12: "un petit jingle intro cool de quelques secondes" when an
// Office In 1 app opens). Agreed: about 1.5 s, skipped by a tap or a key, only the first time an app opens each day,
// sound off unless the person turns it on, a switch to turn it all off, and nothing for people who ask for less motion.
import { store } from '../storage';
import { localDay } from '../localDay';

const listeners = new Set<() => void>();
const changed = () => { for (const fn of listeners) fn(); };
export const onIntroChange = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

/** The intro plays unless the person turned it off. */
export const introOn = () => store.get('intro') !== '0';
export function setIntroOn(on: boolean) { store.set('intro', on ? '1' : '0'); changed(); }

/** Its soft sound, off by default. */
export const introSound = () => store.get('intro:sound') === '1';
export function setIntroSound(on: boolean) { store.set('intro:sound', on ? '1' : '0'); changed(); }

const reducedMotion = () => {
  try { return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false; } catch { return false; }
};

/** Automated browsers (the CI checks) skip it, unless a check asks for it, so a click never lands on the intro. */
const automated = () => {
  try { return navigator.webdriver === true && store.get('intro:test') !== '1'; } catch { return false; }
};

/** True the first time this app opens today (device time), when the intro is on and motion is welcome. */
export function introDue(app: string, now = new Date()): boolean {
  if (!introOn() || reducedMotion() || automated()) return false;
  return store.get(`intro:day:${app}`) !== localDay(now);
}

/** Remembers that this app's intro played today. */
export function introPlayed(app: string, now = new Date()) { store.set(`intro:day:${app}`, localDay(now)); }
