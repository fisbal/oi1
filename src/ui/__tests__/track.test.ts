import { describe, expect, it } from 'vitest';
import { LEVELS, MEASURES, fidelity, grade, lapScore, measureScore, median, report, runScore, showTime, versus, type Lap, type Run } from '../track/score';

// In 1 Track's scoring (Martin, 2026-12-14): each measure against the line the best offices are held to.
const lap = (over: Partial<Lap> = {}): Lap => ({ level: 'everyday', done: true, open: 500, typing: 40, scroll: 100, save: 200, fidelityOpen: 100, fidelitySave: 100, errors: [], ...over });

describe('In 1 Track: the score', () => {
  it('gives 100 at the best line, 0 at the worst, and a fair share in between', () => {
    expect(measureScore('typing', 'everyday', 100)).toBe(100); // 0.1 s feels instant (Nielsen)
    expect(measureScore('typing', 'everyday', 200)).toBe(75); // still "good" for Core Web Vitals
    expect(measureScore('typing', 'everyday', 500)).toBe(0); // "poor" for Core Web Vitals
    expect(measureScore('open', 'everyday', 1000)).toBe(100); // 1 s keeps the flow of thought
    expect(measureScore('open', 'everyday', 10000)).toBe(0); // 10 s loses the attention
    expect(measureScore('open', 'extreme', 5000)).toBe(100); // a 300-page file gets more room
    expect(measureScore('scroll', 'heavy', 99)).toBe(100);
    expect(measureScore('scroll', 'heavy', 60)).toBe(0);
    expect(measureScore('fidelityOpen', 'heavy', 90)).toBe(50); // losing a tenth of a file is serious
    expect(measureScore('save', 'heavy', undefined)).toBe(0);
  });

  it('scores a lap from speed (40 %), fidelity (40 %) and reliability (20 %)', () => {
    expect(lapScore(lap())).toBe(100);
    expect(lapScore(lap({ typing: 500 }))).toBe(90); // one of four speed measures at 0
    expect(lapScore(lap({ fidelitySave: 80 }))).toBe(80); // one of two fidelity measures at 0
    expect(lapScore(lap({ errors: ['x'] }))).toBe(90); // a script error costs half of reliability
    expect(lapScore(lap({ done: false, reason: 'timeout' }))).toBe(0);
  });

  it('counts everyday work for half of the app score and leaves a stopped lap out', () => {
    const run = (laps: Lap[]): Run => ({ app: 'letter', time: 0, device: 'test', laps });
    expect(runScore(run(LEVELS.map(level => lap({ level }))))).toBe(100);
    expect(runScore(run([lap(), lap({ level: 'heavy' }), lap({ level: 'extreme', done: false, reason: 'timeout' })]))).toBe(85);
    expect(runScore(run([lap(), lap({ level: 'heavy', done: false, reason: 'stopped' })]))).toBe(100);
    expect(runScore(run([]))).toBe(0);
    expect([95, 80, 60, 20].map(grade)).toEqual(['excellent', 'good', 'fair', 'weak']);
  });

  it('says how much of a file is there, and what is not', () => {
    expect(fidelity({ words: 100, tables: 2 }, { words: 100, tables: 2, pictures: 0 })).toEqual({ pct: 100, lost: [] });
    const f = fidelity({ words: 100, tables: 1 }, { words: 100, tables: 2 });
    expect(f.pct).toBe(75);
    expect(f.lost).toEqual(['tables 1/2']);
    expect(fidelity({ words: 200 }, { words: 100 }).pct).toBe(50); // too much is as wrong as too little
    expect(fidelity({}, { pictures: 4 })).toEqual({ pct: 0, lost: ['pictures 0/4'] });
  });

  it('compares with another office and writes the report', () => {
    expect(versus(500, 2)).toBe(4); // 0.5 s here, 2 s there: 4 times faster
    expect(versus(4000, 2)).toBe(0.5);
    expect(versus(500, undefined)).toBeNull();
    expect(median([5, 900, 7])).toBe(7);
    expect(showTime(45)).toBe('45 ms');
    expect(showTime(840)).toBe('0.84 s');
    const names = { level: { everyday: 'Everyday', heavy: 'Heavy', extreme: 'Extreme' }, measure: Object.fromEntries(MEASURES.map(m => [m, m])) as Record<(typeof MEASURES)[number], string>, notDone: 'Did not finish' };
    const text = report({ app: 'letter', time: 0, device: 'Windows · 8 cores', laps: [lap({ pages: 1 }), lap({ level: 'heavy', done: false, reason: 'timeout' })] }, 'In 1 Letter', names, { 'Microsoft Word (365)': { everyday: { open: 2 } } });
    expect(text).toContain('In 1 Track · In 1 Letter · 59/100');
    expect(text).toContain('Everyday: 100/100 · 1 p.');
    expect(text).toContain('Heavy: Did not finish (timeout)');
    expect(text).toContain('Microsoft Word (365): open 2 s');
  });
});
