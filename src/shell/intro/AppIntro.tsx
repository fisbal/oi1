// The opening intro of every Office In 1 app (Martin, 2026-12-12): a short scene in the app's colors with its name in
// gold, about 1.5 s, the first time the app opens each day. The app loads underneath meanwhile, so opening is never
// slower; a tap, a click or any key ends it at once. Sound only when the person turned it on (Intro switches in the
// apps window). Nothing for people who ask their device for less motion, nor in automated browsers (prefs.ts).
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { introDue, introPlayed, introSound, introOn, onIntroChange, setIntroOn, setIntroSound } from './prefs';
import { playIntroSound } from './sound';
import { IntroScene } from './scenes';
import { t } from '../i18n';
import './intro.css';

/** How long it lasts, in ms: the scene, then a fade of FADE ms. */
export const INTRO_MS = 1500;
const FADE = 340;
const coarse = () => { try { return window.matchMedia('(pointer: coarse)').matches; } catch { return false; } };

export function AppIntro({ app, name, accent, badge, visible }: { app: string; name: string; accent: string; badge: string; visible: boolean }) {
  const [phase, setPhase] = useState<'idle' | 'play' | 'out' | 'done'>('idle');
  const root = useRef<HTMLDivElement>(null);

  // Decided once, the first time this tab is on screen, before the browser paints (so the app never flashes first).
  useLayoutEffect(() => {
    if (!visible || phase !== 'idle') return;
    if (!introDue(app)) { setPhase('done'); return; }
    introPlayed(app);
    setPhase('play');
    if (introSound()) playIntroSound(app);
  }, [visible, phase, app]);

  // Its timeline, and every way to end it early.
  useEffect(() => {
    if (phase !== 'play') return;
    const out = window.setTimeout(() => setPhase('out'), INTRO_MS - FADE);
    const skip = () => setPhase(p => (p === 'play' ? 'out' : p));
    window.addEventListener('keydown', skip, true);
    return () => { window.clearTimeout(out); window.removeEventListener('keydown', skip, true); };
  }, [phase]);
  useEffect(() => {
    if (phase !== 'out') return;
    const end = window.setTimeout(() => setPhase('done'), FADE);
    return () => window.clearTimeout(end);
  }, [phase]);
  // Leaving the tab ends it (a hidden scene must not keep running).
  useEffect(() => { if (!visible && (phase === 'play' || phase === 'out')) setPhase('done'); }, [visible, phase]);

  // In 1 Letter: the pen follows the ink as it writes.
  useEffect(() => {
    if (phase !== 'play' || app !== 'letter') return;
    const svg = root.current?.querySelector('svg');
    const ink = svg?.querySelector<SVGPathElement>('.ia-writing');
    const pen = svg?.querySelector<SVGGElement>('.ia-pen');
    if (!ink || !pen) return;
    const total = ink.getTotalLength?.() ?? 0;
    if (!total) return;
    const start = performance.now() + 220, run = 820;
    let frame = 0;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start) / run));
      ink.style.strokeDashoffset = String(1 - k);
      const at = ink.getPointAtLength(total * k);
      pen.setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, app]);

  if (phase !== 'play' && phase !== 'out') return null;
  const word = name.replace(/^In 1 /, '');
  return (
    <div ref={root} className={`app-intro${phase === 'out' ? ' out' : ''}`} data-intro={app} role="presentation"
      style={{ '--accent': accent, '--intro-ms': `${INTRO_MS}ms` } as CSSProperties}
      onPointerDown={e => { e.preventDefault(); setPhase('out'); }}>
      <div className="intro-glow" aria-hidden="true" />
      <div className="intro-stage">
        <IntroScene app={app} accent={accent} badge={badge} />
        <div className="intro-name notranslate" translate="no" aria-label={name}>
          {word !== name && <span className="intro-pre">In <span className="gold-text">1</span></span>}
          <span className="intro-word">{word}</span>
        </div>
      </div>
      <span className="intro-skip">{t(coarse() ? 'intro.skip' : 'intro.skipKey')}</span>
    </div>
  );
}

/** The two switches in the apps window: the intro itself, and its sound. */
export function IntroSwitches() {
  const [, redraw] = useState(0);
  useEffect(() => onIntroChange(() => redraw(n => n + 1)), []);
  const on = introOn(), sound = introSound();
  return (
    <>
      <button type="button" className={`glass-pill intro-switch${on ? ' on' : ''}`} role="switch" aria-checked={on} data-testid="intro-on"
        title={t('intro.hint')} onClick={() => setIntroOn(!on)}>
        <span aria-hidden="true">✦</span> <span>{t('intro.title')}</span>{on && <small>✓</small>}
      </button>
      <button type="button" className={`glass-pill intro-switch${on && sound ? ' on' : ''}`} role="switch" aria-checked={on && sound} data-testid="intro-sound"
        disabled={!on} title={t('intro.soundHint')}
        onClick={() => { const next = !sound; setIntroSound(next); if (next) playIntroSound('letter'); }}>
        <span aria-hidden="true">♪</span> <span>{t('intro.sound')}</span>{on && sound && <small>✓</small>}
      </button>
    </>
  );
}
