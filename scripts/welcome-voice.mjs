// Makes the narrator's voice of the welcome video (src/shell/welcome/voice/): one clip per beat, in a warm female voice,
// from the texts of src/shell/welcome/script.ts in each language. Run it again whenever a welcome.* text changes (the
// test src/shell/welcome/__tests__/voice.test.ts fails until then). Not run in CI: it needs the voice model.
//
// The voice: Kokoro-82M (hexgrad, Apache-2.0 licence, free for any use), run on this computer with kokoro-onnx; the
// voices are af_heart (English), ff_siwis (French), ef_dora (Spanish), pf_dora (Portuguese). Kokoro has no German
// voice: German uses the device's own voice (Welcome.tsx).
// Needs: python3 -m venv v && v/bin/pip install kokoro-onnx soundfile; the model files kokoro-v1.0.onnx and
// voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx releases, model-files-v1.0); ffmpeg.
//   KOKORO_PY=v/bin/python KOKORO_DIR=<folder of the model files> node scripts/welcome-voice.mjs
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tmp = mkdtempSync(join(tmpdir(), 'welcome-voice-'));
const entry = join(tmp, 'entry.ts');
writeFileSync(entry, `
import { loadLanguage, setLanguage, t } from ${JSON.stringify(join(process.cwd(), 'src/shell/i18n.ts'))};
import { SCENE_IDS, beats, spoken, fingerprint } from ${JSON.stringify(join(process.cwd(), 'src/shell/welcome/script.ts'))};
const out: Record<string, Record<string, { text: string; fp: string }>> = {};
for (const lang of ['en', 'fr', 'es', 'pt'] as const) {
  await loadLanguage(lang); await setLanguage(lang);
  out[lang] = {};
  for (const s of SCENE_IDS) beats(s, k => t(k as never)).forEach((b, i) => { out[lang][s + '-' + i] = { text: spoken(b), fp: fingerprint(spoken(b)) }; });
}
console.log(JSON.stringify(out));
`);
await build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', outfile: join(tmp, 'entry.mjs'), logLevel: 'error',
  // i18n.ts sets the page's language: give it a stand-in page.
  banner: { js: 'globalThis.document = { documentElement: {} }; globalThis.localStorage = { getItem: () => null, setItem() {} };' } });
const texts = execFileSync('node', [join(tmp, 'entry.mjs')], { encoding: 'utf8', env: { ...process.env } });
writeFileSync(join(tmp, 'texts.json'), texts);
execFileSync(process.env.KOKORO_PY || 'python3', ['scripts/welcome-voice.py', join(tmp, 'texts.json'), 'src/shell/welcome/voice', process.env.KOKORO_DIR || '.'], { stdio: 'inherit' });
