// The narrator of the welcome video says what the screen says: every recorded clip was made from the current text
// (fingerprint), exists as a file, and the apps of the video are the apps of the suite. When a welcome.* text changes,
// make the voice again: node scripts/welcome-voice.mjs (see its header).
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadLanguage, setLanguage, t, type MessageKey } from '../../i18n';
import { modules } from '../../modules';
import { SCENE_IDS, WELCOME_APPS, beats, fingerprint, spoken } from '../script';
import manifest from '../voice/manifest.json';

const M = manifest as Record<string, Record<string, { ms: number; fp: string }>>;

describe('welcome video narrator', () => {
  it('lists the apps of the suite, in the same order, with the same names', () => {
    expect(WELCOME_APPS.map(([id, name]) => [id, name])).toEqual(modules.map(m => [m.id, m.name]));
  });
  for (const lang of ['en', 'fr', 'es', 'pt'] as const) {
    it(`${lang}: every sentence has its clip, made from the current text`, async () => {
      await loadLanguage(lang); await setLanguage(lang);
      const want: string[] = [];
      for (const s of SCENE_IDS) beats(s, k => t(k as MessageKey)).forEach((b, i) => {
        const id = `${s}-${i}`; want.push(id);
        expect(M[lang][id], `${lang} ${id} has no clip`).toBeTruthy();
        expect(M[lang][id].fp, `${lang} ${id}: the text changed since the voice was made ("${spoken(b)}")`).toBe(fingerprint(spoken(b)));
        expect(existsSync(join(__dirname, '..', 'voice', lang, `${id}.mp3`))).toBe(true);
        expect(M[lang][id].ms).toBeGreaterThan(800);
      });
      expect(Object.keys(M[lang]).sort()).toEqual(want.sort());
    });
  }
  it('says "In 1" as "In One" and does not read file extensions', () => {
    expect(spoken('In 1 Letter opens Word files (.docx) and PDF.')).toBe('In One Letter opens Word files and PDF.');
    expect(spoken('In 1 Code+ and In 1 ProDFos')).toBe('In One Code Plus and In One Pro D Fos');
  });
});
