// What the welcome video says, scene by scene and beat by beat (Martin, 2026-12-26: "a beautiful female voice to present
// it", "don't make it too fast, we need to read and understand"). Each beat is one sentence on screen and one clip of
// the narrator; the video waits for the clip to end, plus a breath, before the next beat. Without a voice, a beat lasts
// the time a person takes to read it slowly.
// The same texts make the narrator's recordings: scripts/welcome-voice.mjs writes them from here, and a test checks that
// every recording still says what the screen says.

/** The apps, in the order of the apps window (a test checks it matches modules.ts). Names never change. */
export const WELCOME_APPS = [
  ['letter', 'In 1 Letter'], ['class', 'In 1 Class'], ['stage', 'In 1 Stage'], ['code', 'In 1 Code+'], ['prodfos', 'In 1 ProDFos'],
  ['assistant', 'In 1 Assistant'], ['notes', 'In 1 Notes'], ['plan', 'In 1 Plan'], ['mail', 'In 1 Mail'], ['draw', 'In 1 Draw'],
  ['form', 'In 1 Form'], ['image', 'In 1 Image'],
] as const;

export const SCENE_IDS = ['hello', 'apps', 'together', 'why', 'start'] as const;
export type SceneId = (typeof SCENE_IDS)[number];

type Tr = (key: string) => string;
const NAMES: Record<string, string> = { letter: 'In 1 Letter', class: 'In 1 Class', stage: 'In 1 Stage', mail: 'In 1 Mail', assistant: 'In 1 Assistant' };
const fill = (s: string) => s.replace(/\{(letter|class|stage|mail|assistant)\}/g, (_, k: string) => NAMES[k]);
const join = (a: string, b: string) => `${a.replace(/[.!?:]?\s*$/, '')}. ${b}`;

/** The sentences the narrator says in one scene, one per beat. */
export function beats(scene: SceneId, tr: Tr): string[] {
  switch (scene) {
    case 'hello': return [join(tr('home.welcome'), tr('welcome.s1.text'))];
    case 'apps': return [join(tr('welcome.s2.title'), tr('welcome.s2.text')), ...WELCOME_APPS.map(([id, name]) => join(name, tr(`welcome.app.${id}`)))];
    case 'together': return [join(tr('welcome.s3.title'), fill(tr('welcome.s3.p1'))), ...[2, 3, 4, 5].map(n => fill(tr(`welcome.s3.p${n}`)))];
    case 'why': return [join(tr('welcome.s4.title'), tr('welcome.s4.p1')), ...[2, 3, 4, 5, 6].map(n => tr(`welcome.s4.p${n}`))];
    case 'start': return [join(tr('welcome.s5.title'), tr('welcome.s5.text'))];
  }
}

/** The same sentence as the narrator must say it: "In 1" is said "In One", file extensions are not read out. */
export function spoken(text: string): string {
  return text
    .replace(/\bIn 1\b/g, 'In One')
    .replace(/Code\+/g, 'Code Plus')
    .replace(/ProDFos/g, 'Pro D Fos')
    .replace(/\s*\((?:\.[a-z]+(?:,\s*)?)+\)/g, '')
    .replace(/[«»“”„"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** How long a beat lasts without a voice: slow reading, about 13 characters a second, never under 4.5 s. */
export const readMs = (text: string) => Math.max(4500, Math.round(text.length * 75));
/** The breath after each clip of the narrator, before the next beat. */
export const BREATH_MS = 1100;

/** A short fingerprint of a sentence, kept beside each recording so a changed text is noticed. */
export function fingerprint(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
