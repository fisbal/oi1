// The narrator of the welcome video (Martin, 2026-12-26: "a beautiful female voice to present it"). English, French,
// Spanish and Portuguese: clips recorded once with Kokoro-82M (Apache-2.0) by scripts/welcome-voice.mjs, shipped with
// the app (each clip is a hashed file: kept on the device once heard, works offline). Other languages (German): the
// device's own voice, a female one when the device has one. The voice is on unless the person turns it off.
import { store } from '../storage';
import manifest from './voice/manifest.json';

const URLS = import.meta.glob('./voice/*/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const MANIFEST = manifest as Record<string, Record<string, { ms: number; fp: string }>>;

export const voiceOn = () => store.get('welcome:voice') !== '0';
export const setVoiceOn = (on: boolean) => store.set('welcome:voice', on ? '1' : '0');

/** The recorded clip of a beat in a language, if there is one. */
export function clipOf(lang: string, scene: string, beat: number): { url: string; ms: number } | null {
  const id = `${scene}-${beat}`;
  const url = URLS[`./voice/${lang}/${id}.mp3`], info = MANIFEST[lang]?.[id];
  return url && info ? { url, ms: info.ms } : null;
}

/** Female voices that devices commonly have, best first (Windows/Edge natural voices, Apple, Google, Android). */
const FEMALE = /(Katja|Amala|Seraphina|Hedda|Vicki|Petra|Anna|Marlene|Helena|Jenny|Aria|Ava|Emma|Michelle|Denise|Eloise|Vivienne|Brigitte|Sylvie|Elvira|Lucia|Paulina|Francisca|Raquel|Luciana|Fernanda|Joana|Samantha|Karen|Moira|Tessa|Zira|Hazel|Susan|Female|Frau|femme|mujer|mulher|weiblich)/i;
function deviceVoice(lang: string): SpeechSynthesisVoice | null {
  try {
    const all = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(lang));
    return all.find(v => FEMALE.test(v.name) && /natural|online|neural|premium|enhanced/i.test(v.name))
      ?? all.find(v => FEMALE.test(v.name)) ?? all.find(v => /google/i.test(v.name)) ?? all[0] ?? null;
  } catch { return null; }
}
export const canSpeak = (lang: string) => !!clipOf(lang, 'hello', 0) || (typeof speechSynthesis !== 'undefined' && !!deviceVoice(lang));

/** Says one beat. onEnd when it has finished; onBlocked when the browser waits for a tap before any sound. */
export class Narrator {
  private audio: HTMLAudioElement | null = null;
  private speaking: SpeechSynthesisUtterance | null = null;
  private token = 0;

  say(lang: string, scene: string, beat: number, text: string, onEnd: () => void, onBlocked: () => void) {
    this.stop();
    const my = ++this.token;
    const done = () => { if (my === this.token) onEnd(); };
    const clip = clipOf(lang, scene, beat);
    if (clip) {
      const a = this.audio ?? (this.audio = new Audio());
      a.src = clip.url;
      a.onended = done;
      a.play().catch((e: unknown) => { if (my === this.token && (e as Error)?.name === 'NotAllowedError') onBlocked(); });
      return;
    }
    try {
      const u = new SpeechSynthesisUtterance(text);
      const v = deviceVoice(lang);
      if (v) u.voice = v;
      u.lang = v?.lang ?? lang;
      u.rate = 0.92; u.pitch = 1.05;
      u.onend = done;
      this.speaking = u;
      speechSynthesis.speak(u);
    } catch { /* no voice on this device: the video goes on silently */ }
  }
  pause() { this.audio?.pause(); try { if (this.speaking) speechSynthesis.pause(); } catch { /* none */ } }
  resume() { if (this.audio?.src && !this.audio.ended) void this.audio.play().catch(() => {}); try { if (this.speaking) speechSynthesis.resume(); } catch { /* none */ } }
  stop() {
    this.token++;
    if (this.audio) { this.audio.onended = null; this.audio.pause(); }
    try { if (this.speaking) { this.speaking.onend = null; speechSynthesis.cancel(); } } catch { /* none */ }
    this.speaking = null;
  }
  /** True while a recorded clip plays (the checks look at it). */
  get playingClip() { return !!this.audio && !this.audio.paused && !this.audio.ended; }
}
