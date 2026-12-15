// In 1 Track, the screen (Martin, 2026-12-14): the start line, the lap being driven (the real app, live, in the bay),
// the scoreboard, and the comparison with Microsoft 365 and the other offices on the same files and the same device.
// The app gives a driver (for In 1 Letter: src/modules/letter/trackLaps.tsx); the scoring is in score.ts.

import { useEffect, useRef, useState } from 'react';
import { t, type MessageKey } from '../../shell/i18n';
import { useLanguage } from '../../shell/useLanguage';
import {
  LEVELS, MEASURES, RIVALS, deviceName, grade, lapParts, lapScore, loadStore, measureScore, report, runScore, saveStore, showLine,
  showMeasure, showTime, versus, type Counts, type CourseEntry, type Lap, type Level, type MeasureId, type RivalTimes, type Run, type TrackStore,
} from './score';
import { setTrackOn } from './owner';
import './track.css';

export type TrackStep = 'open' | 'typing' | 'scroll' | 'save' | 'check';

export interface TrackDriver {
  app: string;
  appName: string;
  /** The folder of the course: course.json and its files. */
  base: string;
  /** Drives one lap in `bay` and gives back what it measured. */
  runLap(entry: CourseEntry, bytes: ArrayBuffer, bay: HTMLElement, opts: { signal: AbortSignal; onStep: (s: TrackStep) => void }): Promise<Lap>;
  /** Opens a file of the course in the app, like any document. */
  open(entry: CourseEntry, bytes: ArrayBuffer): void;
}

const LEVEL_KEY: Record<Level, MessageKey> = { everyday: 'track.level.everyday', heavy: 'track.level.heavy', extreme: 'track.level.extreme' };
const MEASURE_KEY: Record<MeasureId, MessageKey> = {
  open: 'track.m.open', typing: 'track.m.typing', scroll: 'track.m.scroll', save: 'track.m.save', fidelityOpen: 'track.m.fidelityOpen', fidelitySave: 'track.m.fidelitySave',
};
const STEP_KEY: Record<TrackStep, MessageKey> = { open: 'track.step.open', typing: 'track.step.typing', scroll: 'track.step.scroll', save: 'track.step.save', check: 'track.step.check' };
const NOT_COUNTS = new Set(['id', 'file', 'bytes', 'paragraphs']);

async function loadCourse(base: string): Promise<CourseEntry[]> {
  const res = await fetch(`${base}course.json`);
  if (!res.ok) throw new Error(`course.json: ${res.status}`);
  const course = await res.json() as { files: (Record<string, number | string> & { id: Level; file: string; bytes: number })[] };
  return course.files.map(f => {
    const counts: Counts = {};
    for (const [k, v] of Object.entries(f)) if (!NOT_COUNTS.has(k) && typeof v === 'number') counts[k] = v;
    return { id: f.id, file: f.file, bytes: f.bytes, counts };
  });
}

async function fileBytes(base: string, entry: CourseEntry): Promise<ArrayBuffer> {
  const res = await fetch(base + entry.file);
  if (!res.ok) throw new Error(`${entry.file}: ${res.status}`);
  return res.arrayBuffer();
}

/** The score in a ring, like a dial. */
function Dial({ score, size = 132 }: { score: number; size?: number }) {
  const r = size / 2 - 9, around = 2 * Math.PI * r;
  return (
    <div className={`track-dial g-${grade(score)}`} style={{ width: size, height: size }} role="img" aria-label={`${score} / 100`}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="rail" />
        <circle cx={size / 2} cy={size / 2} r={r} className="arc" strokeDasharray={`${(around * score) / 100} ${around}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <b>{score}</b>
      <small>/ 100</small>
    </div>
  );
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div className="track-bar">
      <span>{label}</span>
      <i className={`g-${grade(value)}`}><u style={{ width: `${value}%` }} /></i>
      <b>{value}</b>
    </div>
  );
}

/** A box for seconds with its own stopwatch: press, do the action in the other office, press again. */
function Seconds({ value, onChange, label }: { value: number | undefined; onChange: (v: number | undefined) => void; label: string }) {
  const [since, setSince] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (since === null) return;
    const id = window.setInterval(() => setNow(performance.now()), 100);
    return () => window.clearInterval(id);
  }, [since]);
  const press = () => {
    if (since === null) { setSince(performance.now()); setNow(performance.now()); return; }
    onChange(Math.round((performance.now() - since) / 100) / 10);
    setSince(null);
  };
  return (
    <span className="track-seconds">
      <input type="number" inputMode="decimal" min={0} step={0.1} aria-label={label} placeholder="s"
        value={since !== null ? ((now - since) / 1000).toFixed(1) : value ?? ''} readOnly={since !== null}
        onChange={e => { const n = parseFloat(e.target.value); onChange(Number.isFinite(n) && n > 0 ? n : undefined); }} />
      <button type="button" className={since !== null ? 'on' : ''} onClick={press} title={t(since !== null ? 'track.rival.stop' : 'track.rival.start')} aria-label={`${label}: ${t(since !== null ? 'track.rival.stop' : 'track.rival.start')}`}>
        {since !== null ? '■' : '⏱'}
      </button>
    </span>
  );
}

function LapCard({ lap, entry, onOpen }: { lap: Lap; entry: CourseEntry | undefined; onOpen: () => void }) {
  const parts = lapParts(lap);
  return (
    <section className="track-lap" data-level={lap.level} data-done={lap.done}>
      <header>
        <div>
          <h3>{t(LEVEL_KEY[lap.level])}</h3>
          <p>{[lap.pages ? (lap.pages === 1 ? t('track.page1') : t('track.pages', { n: lap.pages })) : '', entry ? t('track.words', { n: entry.counts.words ?? 0 }) : ''].filter(Boolean).join(' · ')}</p>
        </div>
        {lap.done ? <span className={`track-pill g-${grade(lapScore(lap))}`}>{lapScore(lap)}</span> : <span className="track-pill g-weak">0</span>}
      </header>
      {!lap.done && <p className="track-fail">{t(lap.reason === 'timeout' ? 'track.fail.timeout' : lap.reason === 'stopped' ? 'track.fail.stopped' : 'track.fail.error')}</p>}
      {lap.done && <>
        <Bar label={t('track.speed')} value={parts.speed} />
        <Bar label={t('track.fidelity')} value={parts.fidelity} />
        <Bar label={t('track.reliability')} value={parts.reliability} />
        <table>
          <thead><tr><th>{t('track.col.measure')}</th><th>{t('track.col.result')}</th><th>{t('track.col.best')}</th></tr></thead>
          <tbody>
            {MEASURES.map(id => (
              <tr key={id} data-measure={id}>
                <td><i className={`track-dot g-${grade(measureScore(id, lap.level, lap[id]))}`} />{t(MEASURE_KEY[id])}</td>
                <td>{showMeasure(id, lap)}</td>
                <td>{showLine(id, lap.level)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>}
      {!!lap.lost?.length && <p className="track-lost">{t('track.lost')} {lap.lost.join(', ')}</p>}
      {lap.errors.map((e, i) => <p key={i} className="track-fail">{e}</p>)}
      {entry && <button type="button" className="track-link" onClick={onOpen}>{t('track.openFile')}</button>}
    </section>
  );
}

function Rivals({ run, store, base, course, appName, onChange }: { run: Run; store: TrackStore; base: string; course: CourseEntry[]; appName: string; onChange: (rivals: Record<string, RivalTimes>) => void }) {
  const [rival, setRival] = useState(() => Object.keys(store.rivals)[0] ?? RIVALS[0]);
  const times = store.rivals[rival] ?? {};
  const set = (level: Level, what: 'open' | 'save', v: number | undefined) => {
    onChange({ ...store.rivals, [rival]: { ...times, [level]: { ...times[level], [what]: v } } });
  };
  const verdict = (ours: number | undefined, theirs: number | undefined) => {
    const x = versus(ours, theirs);
    if (x === null) return <span className="track-vs">–</span>;
    return <span className={`track-vs ${x >= 1 ? 'ahead' : 'behind'}`}>{x >= 1 ? t('track.rival.faster', { x }) : t('track.rival.slower', { x: Math.round((1 / x) * 10) / 10 })}</span>;
  };
  return (
    <section className="track-rivals">
      <h3>{t('track.rival.title')}</h3>
      <p>{t('track.rival.how', { app: appName })}</p>
      <label className="track-pick">{t('track.rival.which')}
        <select value={rival} onChange={e => setRival(e.target.value)}>
          {[...new Set([...RIVALS, ...Object.keys(store.rivals)])].map(r => <option key={r}>{r}</option>)}
        </select>
      </label>
      <div className="track-rival-grid">
        {run.laps.filter(l => l.done).map(lap => {
          const entry = course.find(c => c.id === lap.level);
          const r = times[lap.level] ?? {};
          return (
            <div key={lap.level} className="track-rival-row" data-level={lap.level}>
              <div className="track-rival-file">
                <b>{t(LEVEL_KEY[lap.level])}</b>
                {entry && <a href={base + entry.file} download={`In1Track-${entry.file}`}>{t('track.rival.download')}</a>}
              </div>
              {(['open', 'save'] as const).map(what => (
                <div key={what} className="track-rival-cell">
                  <span>{t(MEASURE_KEY[what])}</span>
                  <span className="ours">{appName}: <b>{showTime(lap[what])}</b></span>
                  <span className="theirs">{rival}: <Seconds value={r[what]} onChange={v => set(lap.level, what, v)} label={`${rival}, ${t(LEVEL_KEY[lap.level])}, ${t(MEASURE_KEY[what])}`} /></span>
                  {verdict(lap[what], r[what])}
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <p className="track-note">{t('track.rival.note')}</p>
    </section>
  );
}

export default function Track({ driver, onClose }: { driver: TrackDriver; onClose: () => void }) {
  useLanguage();
  const [store, setStore] = useState<TrackStore>(() => loadStore(driver.app));
  const [view, setView] = useState<'start' | 'running' | 'board'>(() => (store.runs.length ? 'board' : 'start'));
  const [course, setCourse] = useState<CourseEntry[]>([]);
  const [error, setError] = useState('');
  const [now, setNow] = useState<{ level: Level; step: TrackStep; n: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const bay = useRef<HTMLDivElement>(null);
  const stop = useRef<AbortController | null>(null);
  const files = useRef(new Map<string, ArrayBuffer>());

  useEffect(() => {
    loadCourse(driver.base).then(setCourse, e => setError(String((e as Error).message ?? e)));
    return () => stop.current?.abort();
  }, [driver.base]);
  // Escape closes the track, like a dialog; while a lap runs it stops the run first.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); if (stop.current) stop.current.abort(); else onClose(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const bytesOf = async (entry: CourseEntry) => {
    const had = files.current.get(entry.file);
    if (had) return had;
    const b = await fileBytes(driver.base, entry);
    files.current.set(entry.file, b);
    return b;
  };

  const start = async () => {
    if (!course.length) return;
    setError('');
    setView('running');
    const ctl = new AbortController();
    stop.current = ctl;
    const laps: Lap[] = [];
    try {
      for (const [i, entry] of LEVELS.map(l => course.find(c => c.id === l)).filter((e): e is CourseEntry => !!e).entries()) {
        if (ctl.signal.aborted) break;
        setNow({ level: entry.id, step: 'open', n: i });
        const bytes = await bytesOf(entry);
        await new Promise(r => setTimeout(r, 150)); // the bay is on the screen before the lap starts
        laps.push(await driver.runLap(entry, bytes, bay.current!, { signal: ctl.signal, onStep: step => setNow({ level: entry.id, step, n: i }) }));
      }
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
    stop.current = null;
    setNow(null);
    const driven = laps.filter(l => l.reason !== 'stopped');
    if (driven.length) {
      const run: Run = { app: driver.app, time: Date.now(), device: deviceName(), laps: driven };
      const next = { ...store, runs: [run, ...store.runs].slice(0, 5) };
      saveStore(driver.app, next);
      setStore(next);
      setView('board');
    } else setView(store.runs.length ? 'board' : 'start');
  };

  const run = store.runs[0];
  const before = store.runs[1];
  const names = () => ({
    level: Object.fromEntries(LEVELS.map(l => [l, t(LEVEL_KEY[l])])) as Record<Level, string>,
    measure: Object.fromEntries(MEASURES.map(m => [m, t(MEASURE_KEY[m])])) as Record<MeasureId, string>,
    notDone: t('track.notDone'),
  });
  const copy = async () => {
    if (!run) return;
    try { await navigator.clipboard.writeText(report(run, driver.appName, names(), store.rivals)); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { /* the clipboard is closed to this page */ }
  };
  const openFile = async (entry: CourseEntry) => { driver.open(entry, await bytesOf(entry)); onClose(); };
  const setRivals = (rivals: Record<string, RivalTimes>) => { const next = { ...store, rivals }; saveStore(driver.app, next); setStore(next); };
  const hide = () => { setTrackOn(false); onClose(); };
  const score = run ? runScore(run) : 0;
  const delta = run && before ? score - runScore(before) : null;

  return (
    <div className={`track is-${view}`} role="dialog" aria-modal="true" aria-label={t('track.title')}>
      <header className="track-top">
        <div className="track-name"><b>In 1 Track</b><span>{driver.appName}</span></div>
        {view === 'running' && now && (
          <div className="track-now" role="status">
            <span className="track-lapno">{t('track.lap', { n: now.n + 1, of: Math.max(course.length, 1) })} · {t(LEVEL_KEY[now.level])}</span>
            <span className="track-step">{t(STEP_KEY[now.step])}</span>
          </div>
        )}
        {view === 'running'
          ? <button type="button" className="track-btn" onClick={() => stop.current?.abort()}>{t('track.stop')}</button>
          : <button type="button" className="track-x" onClick={onClose} aria-label={t('letter.close')} title={t('letter.close')}>×</button>}
      </header>

      {view === 'running' && <div className="track-progress"><i style={{ width: `${now ? ((now.n + (['open', 'typing', 'scroll', 'save', 'check'].indexOf(now.step) + 1) / 6) / Math.max(course.length, 1)) * 100 : 0}%` }} /></div>}
      {/* The bay: the real app, driven live. It stays in the page between laps so the next lap starts in the same room. */}
      <div className="track-bay" ref={bay} hidden={view !== 'running'} />

      {view === 'start' && (
        <main className="track-main track-startline">
          <h2>{t('track.title')}</h2>
          <p className="track-lead">{t('track.lead', { app: driver.appName })}</p>
          <ol className="track-course">
            {LEVELS.map(l => {
              const e = course.find(c => c.id === l);
              return <li key={l}><b>{t(LEVEL_KEY[l])}</b><span>{t(`track.level.${l}.what` as MessageKey)}{e ? ` · ${t('track.words', { n: e.counts.words ?? 0 })}` : ''}</span></li>;
            })}
          </ol>
          <p className="track-note">{t('track.measures')}</p>
          <p className="track-note">{t('track.keepOpen')}</p>
          {error && <p className="track-fail">{error}</p>}
          <button type="button" className="track-go" onClick={start} disabled={!course.length}>{t('track.run')}</button>
          <p className="track-note track-owner">{t('track.owner')} <button type="button" className="track-link" onClick={hide}>{t('track.hide')}</button></p>
        </main>
      )}

      {view === 'board' && run && (
        <main className="track-main track-board">
          <section className="track-total">
            <Dial score={score} />
            <div>
              <h2>{driver.appName}: {t(`track.grade.${grade(score)}` as MessageKey)}</h2>
              <p>{new Date(run.time).toLocaleString()} · {run.device}</p>
              {delta !== null && <p className={`track-delta ${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}`}>{delta > 0 ? t('track.delta.up', { n: delta }) : delta < 0 ? t('track.delta.down', { n: -delta }) : t('track.delta.same')}</p>}
              <p className="track-note">{t('track.scale')}</p>
            </div>
          </section>
          {error && <p className="track-fail">{error}</p>}
          <div className="track-laps">
            {run.laps.map(lap => {
              const entry = course.find(c => c.id === lap.level);
              return <LapCard key={lap.level} lap={lap} entry={entry} onOpen={() => { if (entry) void openFile(entry); }} />;
            })}
          </div>
          <Rivals run={run} store={store} base={driver.base} course={course} appName={driver.appName} onChange={setRivals} />
          <p className="track-note track-sources">{t('track.sources')}</p>
          <p className="track-note track-owner">{t('track.owner')} <button type="button" className="track-link" onClick={hide}>{t('track.hide')}</button></p>
          <footer className="track-actions">
            <button type="button" className="track-go" onClick={start} disabled={!course.length}>{t('track.again')}</button>
            <button type="button" className="track-btn" onClick={copy}>{copied ? t('track.copied') : t('track.copy')}</button>
            <button type="button" className="track-btn" onClick={onClose}>{t('letter.close')}</button>
          </footer>
        </main>
      )}
    </div>
  );
}
