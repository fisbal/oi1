// In 1 Track: the proving ground of Office In 1 (Martin, 2026-12-14: "something we use to test a new car to see the
// performance and the quality and to know if the product can satisfy the user... compared against what is already
// done, Microsoft 365 and others. I want the best").
//
// An app is driven on a course of three files (everyday, heavy, extreme). Each lap measures six things, and each is
// scored from 0 to 100 against the line the best apps are held to, not against Office In 1's own past:
//   - Typing: 0.1 s is the limit for feeling that the app reacts at once (Jakob Nielsen, "Response Times: The 3
//     Important Limits", 1993, from Miller 1968 and Card, Robertson & Mackinlay 1991); Google's Core Web Vitals call an
//     interaction good up to 200 ms and poor past 500 ms (web.dev, "Interaction to Next Paint").
//   - Opening and saving: 1 s keeps the flow of thought, 10 s is the limit of attention (Nielsen, same article). A
//     50-page and a 300-page file get more room, in the same proportion.
//   - Scrolling: a frame that takes more than 50 ms is one the eye sees as a jerk (a "long task" in the W3C Long Tasks
//     API; RAIL model, web.dev).
//   - Fidelity: what the file really holds is known (the course is written by an independent Word writer), so 100 %
//     means "everything Microsoft Word would show is there"; under 80 % scores 0.
// This file only counts and scores; it has no screen and no app in it, so it is tested alone (track.test.ts).

export const LEVELS = ['everyday', 'heavy', 'extreme'] as const;
export type Level = (typeof LEVELS)[number];

export const MEASURES = ['open', 'typing', 'scroll', 'save', 'fidelityOpen', 'fidelitySave'] as const;
export type MeasureId = (typeof MEASURES)[number];

/** What a file holds: words, headings, tables... by name. */
export type Counts = Record<string, number>;

/** One file of the course, with what was really written into it. */
export interface CourseEntry { id: Level; file: string; counts: Counts; bytes: number }

/** One lap: an app driven on one file. Times are in milliseconds, scroll and fidelity in percent. */
export interface Lap {
  level: Level;
  /** The lap went to its end. When false, `reason` says why and the lap scores 0. */
  done: boolean;
  reason?: 'timeout' | 'error' | 'stopped';
  pages?: number;
  words?: number;
  bytes?: number;
  open?: number;
  typing?: number;
  /** Share of frames drawn in 50 ms or less while the document scrolls. */
  scroll?: number;
  fps?: number;
  save?: number;
  fidelityOpen?: number;
  fidelitySave?: number;
  /** What was not all there after opening and after saving, like "tables 9/10". */
  lost?: string[];
  errors: string[];
}

export interface Run {
  app: string;
  /** When the track was run, in milliseconds since 1970. */
  time: number;
  device: string;
  laps: Lap[];
}

/** Times entered by hand for another office suite on the same files and the same device, in seconds. */
export type RivalTimes = Partial<Record<Level, { open?: number; save?: number }>>;
export interface TrackStore { runs: Run[]; rivals: Record<string, RivalTimes> }

export const RIVALS = ['Microsoft Word (365)', 'Google Docs', 'LibreOffice Writer', 'WPS Writer', 'Apple Pages'];

/** [best, worst]: at `best` or better the measure scores 100, at `worst` or beyond it scores 0. */
type Line = [number, number];
const TIME: Record<Level, Line> = { everyday: [1000, 10000], heavy: [2500, 15000], extreme: [5000, 30000] };
export const LINES: Record<MeasureId, Record<Level, Line>> = {
  open: TIME,
  save: TIME,
  typing: { everyday: [100, 500], heavy: [100, 500], extreme: [100, 500] },
  scroll: { everyday: [98, 60], heavy: [98, 60], extreme: [98, 60] },
  fidelityOpen: { everyday: [100, 80], heavy: [100, 80], extreme: [100, 80] },
  fidelitySave: { everyday: [100, 80], heavy: [100, 80], extreme: [100, 80] },
};

const clamp = (n: number) => Math.max(0, Math.min(100, n));

/** 0 to 100 for one measure of one lap, on the line of the best apps. */
export function measureScore(id: MeasureId, level: Level, value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 0;
  const [best, worst] = LINES[id][level];
  return Math.round(clamp(((value - worst) / (best - worst)) * 100));
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** The three parts of a lap's score. */
export function lapParts(lap: Lap): { speed: number; fidelity: number; reliability: number } {
  if (!lap.done) return { speed: 0, fidelity: 0, reliability: 0 };
  const s = (id: MeasureId) => measureScore(id, lap.level, lap[id]);
  return {
    speed: Math.round(mean([s('open'), s('typing'), s('scroll'), s('save')])),
    fidelity: Math.round(mean([s('fidelityOpen'), s('fidelitySave')])),
    reliability: clamp(100 - 50 * lap.errors.length),
  };
}

/** A lap out of 100: speed 40 %, fidelity 40 %, reliability 20 %. A lap that did not finish scores 0. */
export function lapScore(lap: Lap): number {
  const p = lapParts(lap);
  return Math.round(p.speed * 0.4 + p.fidelity * 0.4 + p.reliability * 0.2);
}

/** Everyday work counts most: it is what people do most. */
export const WEIGHTS: Record<Level, number> = { everyday: 0.5, heavy: 0.35, extreme: 0.15 };

/** The app's score out of 100 over the laps that were run (a stopped lap is left out, a failed one counts 0). */
export function runScore(run: Run): number {
  const laps = run.laps.filter(l => l.reason !== 'stopped');
  const total = laps.reduce((a, l) => a + WEIGHTS[l.level], 0);
  return total ? Math.round(laps.reduce((a, l) => a + lapScore(l) * WEIGHTS[l.level], 0) / total) : 0;
}

export type Grade = 'excellent' | 'good' | 'fair' | 'weak';
export const grade = (score: number): Grade => (score >= 90 ? 'excellent' : score >= 75 ? 'good' : score >= 50 ? 'fair' : 'weak');

/**
 * How much of what a file holds was found, in percent, and what was not all there. Each kind of thing (words, tables,
 * pictures...) counts the same, so 60 lost pictures weigh as much as lost words; too many counts as wrong as too few.
 */
export function fidelity(found: Counts, expected: Counts): { pct: number; lost: string[] } {
  const keys = Object.keys(expected).filter(k => expected[k] > 0);
  const lost: string[] = [];
  const ratios = keys.map(k => {
    const f = found[k] ?? 0, e = expected[k];
    if (f !== e) lost.push(`${k} ${f}/${e}`);
    return Math.min(f, e) / Math.max(f, e);
  });
  return { pct: keys.length ? Math.round(mean(ratios) * 1000) / 10 : 100, lost };
}

/** The middle value: one slow keystroke does not hide how the others felt. */
export function median(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** "0.84 s", "12.4 s", "45 ms": a time as a person reads it. */
export function showTime(ms: number | undefined): string {
  if (ms === undefined) return '–';
  if (ms < 100) return `${Math.round(ms)} ms`;
  const s = ms / 1000;
  return `${s < 10 ? s.toFixed(2) : s.toFixed(1)} s`;
}

/** A measure's value as shown on the scoreboard. */
export function showMeasure(id: MeasureId, lap: Lap): string {
  const v = lap[id];
  if (v === undefined) return '–';
  if (id === 'open' || id === 'save') return showTime(v);
  if (id === 'typing') return `${Math.round(v)} ms`;
  return `${Math.round(v * 10) / 10} %`;
}

/** The best apps' line for a measure, as text: "1.00 s", "100 ms", "100 %". */
export function showLine(id: MeasureId, level: Level): string {
  const best = LINES[id][level][0];
  return id === 'open' || id === 'save' ? showTime(best) : id === 'typing' ? `${best} ms` : `${best} %`;
}

/** Office In 1 against another suite on one time: how many times faster (above 1) or slower (below 1). */
export function versus(ours: number | undefined, theirSeconds: number | undefined): number | null {
  if (!ours || !theirSeconds || theirSeconds <= 0) return null;
  return Math.round((theirSeconds * 1000 / ours) * 10) / 10;
}

const KEY = (app: string) => `oi1:track:${app}`;

/** The last runs and the rivals' times kept on this device. */
export function loadStore(app: string): TrackStore {
  try {
    const s = JSON.parse(localStorage.getItem(KEY(app)) ?? 'null') as TrackStore | null;
    if (s && Array.isArray(s.runs)) return { runs: s.runs, rivals: s.rivals ?? {} };
  } catch { /* nothing kept, or storage is closed */ }
  return { runs: [], rivals: {} };
}

export function saveStore(app: string, store: TrackStore): void {
  try { localStorage.setItem(KEY(app), JSON.stringify({ runs: store.runs.slice(0, 5), rivals: store.rivals })); } catch { /* storage is full or closed */ }
}

/** The device in a few words, to know which machine a score was made on. */
export function deviceName(): string {
  const ua = navigator.userAgent;
  const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac OS X|Macintosh/i.test(ua) ? 'Mac' : /Linux/i.test(ua) ? 'Linux' : 'Device';
  const cores = navigator.hardwareConcurrency ? ` · ${navigator.hardwareConcurrency} cores` : '';
  return `${os}${cores} · ${window.screen.width}×${window.screen.height}`;
}

/** The run as plain text, to paste in a message. Measure and level names are given by the caller, in its language. */
export function report(run: Run, appName: string, names: { level: Record<Level, string>; measure: Record<MeasureId, string>; notDone: string }, rivals: Record<string, RivalTimes> = {}): string {
  const lines = [`In 1 Track · ${appName} · ${runScore(run)}/100`, `${new Date(run.time).toISOString().slice(0, 16).replace('T', ' ')} UTC · ${run.device}`];
  for (const lap of run.laps) {
    lines.push('', `${names.level[lap.level]}: ${lap.done ? `${lapScore(lap)}/100` : `${names.notDone} (${lap.reason ?? ''})`}${lap.pages ? ` · ${lap.pages} p.` : ''}`);
    if (lap.done) for (const id of MEASURES) lines.push(`  ${names.measure[id]}: ${showMeasure(id, lap)} (${measureScore(id, lap.level, lap[id])}/100, best ${showLine(id, lap.level)})`);
    if (lap.lost?.length) lines.push(`  ≠ ${lap.lost.join(', ')}`);
    for (const e of lap.errors) lines.push(`  ! ${e}`);
    for (const [rival, times] of Object.entries(rivals)) {
      const r = times[lap.level];
      if (r?.open || r?.save) lines.push(`  ${rival}: ${names.measure.open} ${r.open ?? '–'} s, ${names.measure.save} ${r.save ?? '–'} s`);
    }
  }
  return lines.join('\n');
}
