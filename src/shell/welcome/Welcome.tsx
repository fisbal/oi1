// The welcome video of In 1 Suite (Martin, 2026-12-26: "a general tuto to present In 1 Suite ... what is Letter and
// Class, how they can work together, the advantages" — "a video"). It plays like a short video (about a minute, five
// scenes, a progress bar per scene, play/pause, back/next), but it is drawn by the app itself: it speaks the person's
// language (the five languages, brand names never translated), weighs almost nothing, works offline and always shows
// the apps as they are. It opens by itself once, the first time In 1 Suite starts; the "Welcome tour" button in the
// apps window and on the home screen plays it again. People who ask for less motion get the same scenes, still.
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { getLanguage, t, type MessageKey } from '../i18n';
import { modules, shortName } from '../modules';
import { SceneArt } from '../Scene';
import { SUITE } from '../brand';
import { welcomeSeen } from './prefs';
import { BREATH_MS, SCENE_IDS, beats, readMs, spoken } from './script';
import { Narrator, canSpeak, clipOf, setVoiceOn, voiceOn } from './voice';
import { store } from '../storage';
import './welcome.css';

/** The scenes. Each lasts as long as its sentences take to say (or to read slowly, without a voice); the last waits. */
export const SCENES = SCENE_IDS.map(id => ({ id }));

const NAME: Record<string, string> = Object.fromEntries(modules.map(m => [m.id, m.name]));
const NAMES = { letter: NAME.letter, class: NAME.class, stage: NAME.stage, mail: NAME.mail, assistant: NAME.assistant };

const reducedMotion = () => { try { return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false; } catch { return false; } };

/** The suite's name with its 1 in gold, wherever the language puts it. */
function Suite({ text }: { text: string }) {
  const [before, after = ''] = text.split(SUITE);
  if (text === before) return <>{text}</>;
  return <>{before}<span className="notranslate" translate="no" style={{ whiteSpace: 'nowrap' }}>In <span className="gold-text">1</span> Suite</span>{after}</>;
}
/** A brand name, never translated by anyone. */
const Brand = ({ name }: { name: string }) => <b className="wt-brand notranslate" translate="no">{name}</b>;
/** A sentence with brand names in it: {class} etc. become the names, kept whole. */
function WithNames({ k }: { k: MessageKey }) {
  const raw = t(k);
  const parts = raw.split(/(\{(?:letter|class|stage|mail|assistant)\})/);
  return <>{parts.map((p, i) => { const m = /^\{(\w+)\}$/.exec(p); return m ? <Brand key={i} name={NAMES[m[1] as keyof typeof NAMES]} /> : <span key={i}>{p}</span>; })}</>;
}

export function WelcomeTour({ onClose, openApp, openFile }: {
  onClose: () => void; openApp: (id: string) => void; openFile: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(() => !reducedMotion());
  const [beat, setBeat] = useState(0); // which sentence of the scene is on
  const [voice, setVoice] = useState(voiceOn);
  const [blocked, setBlocked] = useState(false); // the browser waits for a tap before any sound
  const [again, setAgain] = useState(0); // says the current sentence again (after that tap)
  const still = reducedMotion();
  const ROWS: [string, number][] = VALUES.map((v, i) => [month(i), v]);
  const lang = getLanguage();
  const id = SCENES[scene].id;
  const said = useMemo(() => beats(id, k => t(k as MessageKey)), [id, lang]);
  const narrator = useRef<Narrator | null>(null);
  narrator.current ??= new Narrator();
  // Only the checks speed it up (with the voice off), so they can go through every sentence quickly.
  const speed = Number(store.get('welcome:speed')) || 1;
  const withVoice = voice && !blocked && canSpeak(lang);

  useEffect(() => { const d = ref.current; if (d && !d.open) { d.showModal?.(); d.focus(); } welcomeSeen(); return () => narrator.current?.stop(); }, []);

  const go = useCallback((n: number) => {
    const next = Math.max(0, Math.min(SCENES.length - 1, n));
    setBeat(0); setScene(next);
    if (bar.current) bar.current.style.setProperty('--p', '0');
  }, []);

  // How long each sentence of this scene takes: the narrator's clip and a breath, or slow reading.
  const lengths = useMemo(() => said.map((text, i) => {
    const clip = withVoice ? clipOf(lang, id, i) : null;
    return (clip ? clip.ms + BREATH_MS : readMs(text)) / speed;
  }), [said, withVoice, lang, id, speed]);

  // The narrator says the sentence when it comes on screen.
  const voiceDone = useRef<number | null>(null); // when (in the sentence's own time) the voice finished
  const inBeat = useRef(0);
  useEffect(() => {
    inBeat.current = 0; voiceDone.current = null;
    if (!withVoice || (!playing && !again)) return;
    narrator.current!.say(lang, id, beat, spoken(said[beat] ?? ''), () => { voiceDone.current = inBeat.current; }, () => setBlocked(true));
    if (!playing) narrator.current!.pause();
    return () => narrator.current?.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- play/pause must not start the sentence again
  }, [scene, beat, withVoice, again]);
  const firstPlay = useRef(true);
  useEffect(() => {
    if (firstPlay.current) { firstPlay.current = false; return; } // the sentence's own start plays it
    if (playing) narrator.current?.resume(); else narrator.current?.pause();
  }, [playing]);

  // The clock: one frame loop, the bar drawn directly (no re-render per frame).
  useEffect(() => {
    if (!playing) return;
    const total = lengths.reduce((x, y) => x + y, 0);
    const before = lengths.slice(0, beat).reduce((x, y) => x + y, 0);
    const len = lengths[beat] ?? 0;
    const lastScene = scene === SCENES.length - 1;
    let last = performance.now(), frame = 0;
    const tick = (now: number) => {
      inBeat.current += now - last; last = now;
      const el = inBeat.current;
      // With the voice: the end of the clip and a breath (never more than twice the expected time); without: reading time.
      const ended = withVoice
        ? (voiceDone.current !== null && el - voiceDone.current >= BREATH_MS / speed) || el > len * 2 + 4000
        : el >= len;
      bar.current?.style.setProperty('--p', String(Math.min(1, (before + Math.min(el, len)) / total)));
      if (ended) {
        if (beat < said.length - 1) { setBeat(beat + 1); return; }
        if (!lastScene) { go(scene + 1); return; }
        bar.current?.style.setProperty('--p', '1');
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [scene, beat, playing, lengths, withVoice, said.length, go, speed]);

  // With less motion, every caption of a scene shows at once.
  const shownBeat = still ? 99 : beat;

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === ' ') { e.preventDefault(); setPlaying(p => !p); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(scene + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(scene - 1); }
  };

  // Swipe left or right on a phone or tablet.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const last = scene === SCENES.length - 1;
  const pick = (fn: () => void) => { ref.current?.close(); onClose(); fn(); };

  return (
    <dialog ref={ref} className={`welcome-tour${playing && !still ? '' : ' paused'}${still ? ' still' : ''}`} aria-label={t('welcome.title')} tabIndex={-1}
      onClose={onClose} onCancel={onClose} onKeyDown={onKey}
      onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={e => {
        const s = touch.current; touch.current = null; if (!s) return;
        const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(scene + (dx < 0 ? 1 : -1));
      }}>
      <div className="wt-top">
        <div className="wt-bars" aria-hidden="true">
          {SCENES.map((s, i) => (
            <span key={s.id} className={`wt-seg${i < scene ? ' done' : ''}`} onClick={() => go(i)}>
              {i === scene && <span ref={bar} className="wt-fill" />}
            </span>
          ))}
        </div>
        <span className="wt-count" aria-live="polite">{t('welcome.step', { n: scene + 1, total: SCENES.length })}</span>
        <button type="button" className="wt-x" aria-label={t('welcome.close')} title={t('welcome.close')} onClick={() => ref.current?.close()}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
        </button>
      </div>

      <div className="wt-stage" key={scene} data-scene={id}>
        {id === 'hello' && (
          <section className="wt-hello">
            <div className="wt-orbit" aria-hidden="true">
              {modules.map((m, i) => (
                <span key={m.id} className="wt-orb" style={{ '--i': i, '--n': modules.length, '--accent': m.color } as CSSProperties}>
                  <SceneArt app={m.id} accent={m.color} />
                </span>
              ))}
              <span className="wt-crest notranslate" translate="no">1</span>
            </div>
            <span className="kicker">{t('welcome.s1.kicker')}</span>
            <h2><Suite text={t('home.welcome')} /></h2>
            <p className="wt-lead">{t('welcome.s1.text')}</p>
            <div className="wt-chips">
              {(['welcome.s1.p1', 'welcome.s1.p2', 'welcome.s1.p3'] as const).map((k, i) => <span key={k} className="wt-chip" style={{ '--i': i } as CSSProperties}>{t(k)}</span>)}
            </div>
          </section>
        )}

        {id === 'apps' && (
          <section className="wt-apps">
            <h2>{t('welcome.s2.title')}</h2>
            <p className="wt-lead">{t('welcome.s2.text')}</p>
            <div className="wt-grid">
              {modules.map((m, i) => (
                <button key={m.id} type="button" className={`wt-app${!still && beat === i + 1 ? ' on' : ''}`} disabled={!m.load}
                  style={{ '--i': i, '--accent': m.color } as CSSProperties} onClick={() => pick(() => openApp(m.id))}
                  title={`${m.name} : ${t(`welcome.app.${m.id}` as MessageKey)}`}>
                  <SceneArt app={m.id} accent={m.color} />
                  <span className="notranslate" translate="no">{shortName(m.name)}</span>
                </button>
              ))}
            </div>
            {still
              ? <ul className="wt-desc-all">{modules.map(m => <li key={m.id}><Brand name={m.name} /> {t(`welcome.app.${m.id}` as MessageKey)}</li>)}</ul>
              : (() => { const m = beat > 0 ? modules[Math.min(beat - 1, modules.length - 1)] : null; return m ? (
                <p className="wt-caption" key={m.id} style={{ '--accent': m.color } as CSSProperties}>
                  <Brand name={m.name} /> {t(`welcome.app.${m.id}` as MessageKey)}
                </p>) : <p className="wt-caption wt-caption-empty" aria-hidden="true" />; })()}
          </section>
        )}

        {id === 'together' && (
          <section className="wt-together">
            <h2>{t('welcome.s3.title')}</h2>
            <div className={`wt-demo${shownBeat >= 1 ? ' changed' : ''}`} aria-hidden="true">
              <div className="wt-sheet" >
                <div className="wt-win"><span className="wt-dot" style={{ background: modules[1].code }}>C</span><span className="notranslate" translate="no">{NAMES.class}</span></div>
                <table>
                  <tbody>
                    {ROWS.map((r, i) => (
                      <tr key={r[0]} style={{ '--i': i } as CSSProperties}>
                        <td>{r[0]}</td>
                        <td className={i === 2 ? 'wt-change' : ''}>{i === 2 ? <><span className="old">{r[1]}</span><span className="new">{NEW}</span></> : r[1]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="wt-chart">{ROWS.map((r, i) => <span key={r[0]} className={i === 2 ? 'wt-bar wt-grow' : 'wt-bar'} style={{ '--h': r[1] / 120, '--i': i } as CSSProperties} />)}</div>
              </div>
              <div className="wt-link">
                <span className="wt-send">{t('class.sendToLetter')} →</span>
                <span className="wt-chain">⛓ {t('welcome.s3.linked')}</span>
              </div>
              <div className="wt-page">
                <div className="wt-win"><span className="wt-dot" style={{ background: modules[0].code }}>L</span><span className="notranslate" translate="no">{NAMES.letter}</span></div>
                <i className="wt-line" style={{ width: '70%' }} /><i className="wt-line" style={{ width: '92%' }} /><i className="wt-line" style={{ width: '84%' }} />
                <table className="wt-pasted">
                  <tbody>
                    {ROWS.map((r, i) => (
                      <tr key={r[0]}>
                        <td>{r[0]}</td>
                        <td className={i === 2 ? 'wt-change late' : ''}>{i === 2 ? <><span className="old">{r[1]}</span><span className="new">{NEW}</span></> : r[1]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <i className="wt-line" style={{ width: '88%' }} /><i className="wt-line" style={{ width: '60%' }} />
              </div>
            </div>
            <ul className="wt-points">
              {(['welcome.s3.p1', 'welcome.s3.p2', 'welcome.s3.p3', 'welcome.s3.p4', 'welcome.s3.p5'] as const).map((k, i) => (
                <li key={k} className={i < shownBeat ? 'seen' : i === shownBeat ? 'on' : ''}><WithNames k={k} /></li>
              ))}
            </ul>
          </section>
        )}

        {id === 'why' && (
          <section className="wt-why">
            <h2><Suite text={t('welcome.s4.title')} /></h2>
            <ul>
              {WHY.map(([icon, k], i) => (
                <li key={k} className={i <= shownBeat ? 'in' : ''} style={{ '--i': i } as CSSProperties}>
                  <span className="wt-icon" aria-hidden="true">{icon}</span><span>{t(k)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {id === 'start' && (
          <section className="wt-start">
            <span className="wt-crest big notranslate" translate="no" aria-hidden="true">1</span>
            <h2>{t('welcome.s5.title')}</h2>
            <p className="wt-lead">{t('welcome.s5.text')}</p>
            <div className="wt-actions">
              <button type="button" className="gold-pill" onClick={() => pick(() => openApp('letter'))}>{t('home.newLetter')}</button>
              <button type="button" className="glass-pill" onClick={() => pick(() => openApp('class'))}>{t('welcome.newSheet')}</button>
              <button type="button" className="glass-pill" onClick={() => pick(openFile)}>{t('home.openFile')}</button>
            </div>
          </section>
        )}
      </div>

      {blocked && voice && (
        <button type="button" className="gold-pill wt-unmute" data-testid="welcome-unmute" onClick={() => { setBlocked(false); setAgain(n => n + 1); setPlaying(true); }}>
          <span aria-hidden="true">🔊</span> {t('welcome.voiceTap')}
        </button>
      )}
      <div className="wt-controls">
        <button type="button" className="glass-pill" disabled={scene === 0} onClick={() => go(scene - 1)}>‹ {t('welcome.back')}</button>
        <div className="wt-mid">
        {last
          ? <button type="button" className="glass-pill wt-play" aria-label={t('welcome.replay')} title={t('welcome.replay')}
              onClick={() => { go(0); setPlaying(!still); }}>↺<span className="wt-label"> {t('welcome.replay')}</span></button>
          : <button type="button" className="glass-pill wt-play" aria-label={playing ? t('welcome.pause') : t('welcome.play')} title={playing ? t('welcome.pause') : t('welcome.play')}
              onClick={() => setPlaying(p => !p)}>{playing ? '❚❚' : '▶'}</button>}
        <button type="button" className={`glass-pill wt-voice${voice ? ' on' : ''}`} role="switch" aria-checked={voice} data-testid="welcome-voice"
          aria-label={voice ? t('welcome.voiceOff') : t('welcome.voiceOn')} title={voice ? t('welcome.voiceOff') : t('welcome.voiceOn')}
          onClick={() => { const v = !voice; setVoiceOn(v); setVoice(v); if (v) { setBlocked(false); setAgain(n => n + 1); } else narrator.current?.stop(); }}>
          {voice
            ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>
            : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></svg>}
        </button>
        </div>
        {last
          ? <button type="button" className="gold-pill" onClick={() => ref.current?.close()}>{t('welcome.close')}</button>
          : <button type="button" className="gold-pill" onClick={() => go(scene + 1)}>{t('welcome.next')} ›</button>}
      </div>
    </dialog>
  );
}

// The little sheet of the "work together" scene: sales per month; March changes from 64 to 96.
const VALUES = [42, 58, 64, 81];
const month = (i: number) => { try { return new Date(2026, i, 1).toLocaleString(getLanguage(), { month: 'short' }); } catch { return String(i + 1); } };
const NEW = 96;

const WHY: [string, MessageKey][] = [
  ['▭', 'welcome.s4.p1'], ['⇄', 'welcome.s4.p2'], ['✦', 'welcome.s4.p3'],
  ['⌂', 'welcome.s4.p4'], ['⛨', 'welcome.s4.p5'], ['◎', 'welcome.s4.p6'],
];
