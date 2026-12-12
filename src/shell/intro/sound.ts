// The intro's soft sound, made on the device with Web Audio (no recording, nothing to download, nothing copyrighted):
// a few bell-like notes from a pentatonic scale, a little echo, and for some apps a texture (paper, a swish).
// Quiet on purpose. Only plays after the tap that opened the app, so browsers allow it.

type Texture = 'paper' | 'swish' | 'click' | null;
interface Motif { notes: number[]; step: number; texture: Texture; wave: OscillatorType }

// Notes as semitones from A4 (440 Hz). Each app its own short phrase, all in the same warm key.
const MOTIFS: Record<string, Motif> = {
  letter: { notes: [3, 7, 10, 15], step: 0.16, texture: 'paper', wave: 'sine' },
  class: { notes: [10, 12, 15, 17, 22], step: 0.09, texture: 'click', wave: 'triangle' },
  stage: { notes: [-2, 3, 7, 10, 15], step: 0.14, texture: 'swish', wave: 'sine' },
  code: { notes: [15, 10, 12, 19], step: 0.1, texture: 'click', wave: 'triangle' },
  prodfos: { notes: [3, 10, 15], step: 0.2, texture: 'paper', wave: 'sine' },
  assistant: { notes: [15, 19, 22, 27], step: 0.13, texture: null, wave: 'sine' },
  notes: { notes: [7, 10, 15], step: 0.15, texture: 'paper', wave: 'triangle' },
  plan: { notes: [3, 5, 7, 10, 12], step: 0.1, texture: null, wave: 'triangle' },
  mail: { notes: [10, 7, 15], step: 0.18, texture: 'swish', wave: 'sine' },
  draw: { notes: [12, 15, 19, 22], step: 0.12, texture: 'swish', wave: 'sine' },
  form: { notes: [7, 10, 12, 15], step: 0.12, texture: 'click', wave: 'triangle' },
  image: { notes: [15, 22, 27], step: 0.14, texture: 'click', wave: 'sine' },
};
const DEFAULT: Motif = { notes: [3, 7, 10, 15], step: 0.14, texture: null, wave: 'sine' };

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}

function noise(ac: AudioContext, out: AudioNode, at: number, length: number, freq: number, q: number, level: number) {
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * length), ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const band = ac.createBiquadFilter();
  band.type = 'bandpass'; band.frequency.value = freq; band.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(level, at + length * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  src.connect(band).connect(g).connect(out);
  src.start(at);
  src.stop(at + length + 0.05);
}

/** Plays the app's little phrase (about a second). Does nothing where the device has no Web Audio. */
export function playIntroSound(app: string) {
  const ac = audio();
  if (!ac) return;
  const m = MOTIFS[app] ?? DEFAULT;
  const t0 = ac.currentTime + 0.05;
  const master = ac.createGain();
  master.gain.value = 0.16;
  // A soft echo, like a small room.
  const echo = ac.createDelay(1);
  echo.delayTime.value = 0.19;
  const fb = ac.createGain();
  fb.gain.value = 0.28;
  const tone = ac.createBiquadFilter();
  tone.type = 'lowpass'; tone.frequency.value = 3200;
  master.connect(tone).connect(ac.destination);
  master.connect(echo).connect(fb).connect(echo);
  fb.connect(tone);

  m.notes.forEach((semi, i) => {
    const at = t0 + i * m.step;
    const f = 440 * 2 ** (semi / 12);
    for (const [mult, level] of [[1, 0.5], [2, 0.12]] as const) {
      const o = ac.createOscillator();
      o.type = mult === 1 ? m.wave : 'sine';
      o.frequency.value = f * mult;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(level, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.75);
      o.connect(g).connect(master);
      o.start(at);
      o.stop(at + 0.8);
    }
  });
  if (m.texture === 'paper') { noise(ac, master, t0, 0.32, 2400, 0.7, 0.18); noise(ac, master, t0 + 0.35, 0.5, 5200, 3, 0.05); }
  else if (m.texture === 'swish') noise(ac, master, t0, 0.55, 900, 0.5, 0.16);
  else if (m.texture === 'click') m.notes.forEach((_, i) => noise(ac, master, t0 + i * m.step, 0.03, 3500, 2, 0.12));
  // Let go of the graph once it has rung out.
  window.setTimeout(() => { try { master.disconnect(); fb.disconnect(); } catch { /* already gone */ } }, 2500);
}
