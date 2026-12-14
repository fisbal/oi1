import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fidelity, type Counts } from '../../../ui/track/score';
import { readDocx } from '../docx/read';
import { letterToDocx } from '../docx/write';
import { inventory } from '../trackLaps';

// In 1 Track's course for In 1 Letter (Martin, 2026-12-14): the three Word files in public/track/letter are written by
// python-docx (scripts/track-course.py), and course.json says what is really in each. In 1 Letter must find all of it
// on opening, and all of it again after saving as Word: the same count as the lap on the track, without a screen.
const DIR = 'public/track/letter';
const course = JSON.parse(readFileSync(`${DIR}/course.json`, 'utf8')) as { files: (Record<string, number | string> & { id: string; file: string })[] };
const bytes = (file: string) => { const b = readFileSync(`${DIR}/${file}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };
const counts = (f: Record<string, number | string>): Counts => Object.fromEntries(Object.entries(f).filter(([k, v]) => typeof v === 'number' && k !== 'bytes' && k !== 'paragraphs')) as Counts;

describe('In 1 Track: the course of In 1 Letter', () => {
  it('has the three files, and each file is the size course.json says', () => {
    expect(course.files.map(f => f.id)).toEqual(['everyday', 'heavy', 'extreme']);
    for (const f of course.files) expect(bytes(f.file).byteLength, f.file).toBe(f.bytes);
  });

  for (const f of course.files) {
    it(`${f.id}: everything in the Word file is there on opening and after saving`, async () => {
      const expected = counts(f);
      const read = await readDocx(bytes(f.file));
      expect(fidelity(inventory(read), expected), 'on opening').toEqual({ pct: 100, lost: [] });
      const again = await readDocx(await letterToDocx(read, f.id, 'In 1 Track'));
      expect(fidelity(inventory(again), expected), 'after saving').toEqual({ pct: 100, lost: [] });
    }, 120000);
  }
});
