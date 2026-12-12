// One short animated scene per app for its opening intro (see AppIntro.tsx). Drawn in SVG and animated with CSS
// (intro.css), so they stay sharp from a phone to a 4K screen and cost nothing to load. View box 240 x 160.
// A new app without its own scene gets the default one (its badge in a gold ring): rule 1, every app has one.
import type { ReactNode } from 'react';

const PAPER = '#FBF7EE';
const PAPER_EDGE = '#D9CFB8';
const INK = '#2B2620';
const GOLD = 'url(#oi1-gold)'; // gradients shared by the whole suite, kept in the always-shown Backdrop (Scene.tsx)

/** The handwriting In 1 Letter writes; the pen follows it (AppIntro moves it). Two lines and a signature. */
export const LETTER_WRITING = [
  'M94 62 c4 -10 8 -10 8 0 c0 8 6 8 8 0 c2 -10 8 -10 8 0 c0 8 6 8 8 0 c2 -12 8 -12 8 0 c0 8 6 8 8 0 c2 -8 6 -8 8 -2',
  'M94 82 c3 -8 7 -8 7 0 c0 7 6 7 7 0 c2 -10 7 -10 7 0 c0 6 5 6 7 0 c2 -8 7 -8 7 0 c1 5 5 6 8 0',
  'M116 114 c6 -16 14 -16 10 0 c-3 10 -10 4 -2 -4 c8 -8 16 -4 18 2 c2 4 6 2 10 -4',
].join(' ');

const draw = (d: string, color: string, width: number, i = 0, extra = '') =>
  <path className={`ia-draw ${extra}`} d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width}
    strokeLinecap="round" strokeLinejoin="round" style={{ '--k': i } as React.CSSProperties} />;

const SCENES: Record<string, (accent: string, badge: string) => ReactNode> = {
  // Sheets slide in, a gold pen writes two lines and signs.
  letter: () => <>
    <rect className="ia-sheet back" x="70" y="24" width="96" height="124" rx="4" fill={PAPER} stroke={PAPER_EDGE} opacity=".55" />
    <rect className="ia-sheet front" x="78" y="18" width="96" height="124" rx="4" fill={PAPER} stroke={PAPER_EDGE} />
    {[62, 82, 102].map(y => <line key={y} x1="90" x2="162" y1={y + 6} y2={y + 6} stroke="#E4DAC6" strokeWidth="1" className="ia-fade" />)}
    <path className="ia-writing" d={LETTER_WRITING} pathLength={1} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <g className="ia-pen">
      <path d="M0 0 L3 -9 L9 -5 Z" fill={GOLD} />
      <path d="M3 -9 L28 -42 L35 -37 L9 -5 Z" fill="#1E1C22" stroke="#000" strokeWidth=".6" />
      <path d="M20 -31 L27 -26" stroke={GOLD} strokeWidth="3" />
      <circle cx="31.5" cy="-39.5" r="2.4" fill={GOLD} />
    </g>
  </>,
  // A sheet's cells light up in a wave, a gold selection runs across, the total lights last.
  class: accent => <>
    <rect className="ia-fade" x="48" y="26" width="144" height="108" rx="6" fill={PAPER} stroke={PAPER_EDGE} />
    {Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => (
      <rect key={`${r}${c}`} className={r === 0 ? 'ia-cell head' : 'ia-cell'} x={54 + c * 22.5} y={32 + r * 19.5} width="20.5" height="17.5" rx="2"
        fill={r === 0 ? GOLD : accent} style={{ '--k': r + c } as React.CSSProperties} />
    )))}
    <rect className="ia-select" x="54" y="51.5" width="20.5" height="17.5" rx="2" fill="none" stroke="#B8892E" strokeWidth="2.2" />
    <rect className="ia-total" x="166.5" y="110" width="20.5" height="17.5" rx="2" fill={GOLD} />
  </>,
  // Red curtains open on a lit slide.
  stage: accent => <>
    <rect x="34" y="18" width="172" height="124" rx="4" fill="#15141A" />
    <ellipse className="ia-spot" cx="120" cy="92" rx="70" ry="48" fill="#F2D78B" opacity=".18" />
    <g className="ia-slide">
      <rect x="66" y="44" width="108" height="66" rx="3" fill={PAPER} />
      <rect x="74" y="52" width="58" height="7" rx="2" fill={GOLD} />
      <rect x="74" y="66" width="44" height="4" rx="2" fill="#C9BFA8" />
      <rect x="74" y="75" width="38" height="4" rx="2" fill="#C9BFA8" />
      <circle cx="148" cy="84" r="16" fill={accent} />
    </g>
    <g className="ia-curtain left">
      <path d="M34 22 H122 V142 H34 Z" fill="#8E2433" />
      {[46, 62, 78, 94, 110].map(x => <path key={x} d={`M${x} 22 V142`} stroke="#6A1724" strokeWidth="5" opacity=".7" />)}
    </g>
    <g className="ia-curtain right">
      <path d="M118 22 H206 V142 H118 Z" fill="#8E2433" />
      {[130, 146, 162, 178, 194].map(x => <path key={x} d={`M${x} 22 V142`} stroke="#6A1724" strokeWidth="5" opacity=".7" />)}
    </g>
    <path d="M30 14 H210 V26 Q195 32 180 26 Q165 32 150 26 Q135 32 120 26 Q105 32 90 26 Q75 32 60 26 Q45 32 30 26 Z" fill={GOLD} />
  </>,
  // An editor window: lines of code type themselves, the caret blinks.
  code: accent => <>
    <rect className="ia-fade" x="40" y="24" width="160" height="112" rx="8" fill="#17161C" stroke="#3A3842" />
    {['#E25C5C', '#E8C35F', '#5FC79A'].map((c, i) => <circle key={c} cx={54 + i * 10} cy="35" r="3.2" fill={c} />)}
    {[[0, 60, GOLD], [1, 86, accent], [2, 48, '#8C9CF0'], [1, 70, accent], [2, 54, '#E8875F'], [0, 32, GOLD]].map(([indent, w, c], i) => (
      <rect key={i} className="ia-type" x={56 + (indent as number) * 14} y={50 + i * 13} width={w as number} height="6" rx="3" fill={c as string}
        style={{ '--k': i } as React.CSSProperties} />
    ))}
    <rect className="ia-caret" x="92" y="114" width="2.5" height="10" fill={accent} />
    <text className="ia-pop" x="176" y="128" textAnchor="middle" fontFamily="monospace" fontSize="14" fontWeight="700" fill={GOLD}>&lt;/&gt;</text>
  </>,
  // A PDF page is scanned, then sealed with the gold stamp.
  prodfos: accent => <>
    <path className="ia-sheet front" d="M82 18 H146 L170 42 V142 H82 Z" fill={PAPER} stroke={PAPER_EDGE} />
    <path className="ia-fade" d="M146 18 V42 H170" fill="#E9E1CF" stroke={PAPER_EDGE} />
    {[52, 62, 72, 82, 92].map((y, i) => <rect key={y} className="ia-type" x="92" y={y} width={i % 2 ? 50 : 64} height="4" rx="2" fill="#C9BFA8" style={{ '--k': i } as React.CSSProperties} />)}
    <rect className="ia-scan" x="78" y="18" width="96" height="6" rx="3" fill={accent} opacity=".55" />
    <g className="ia-stamp">
      <circle cx="146" cy="118" r="17" fill={GOLD} />
      <circle cx="146" cy="118" r="12.5" fill="none" stroke="#7A5A1A" strokeWidth="1.4" />
      <path d="M139 118 l5 5 l9 -10" fill="none" stroke="#3A2A08" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </>,
  // A glowing orb wakes up, sparks circle it, rings spread.
  assistant: accent => <>
    <circle className="ia-ring" cx="120" cy="80" r="30" fill="none" stroke={accent} strokeWidth="1.5" />
    <circle className="ia-ring r2" cx="120" cy="80" r="30" fill="none" stroke="#D4A843" strokeWidth="1.2" />
    <circle className="ia-orb" cx="120" cy="80" r="28" fill="url(#oi1-orb)" />
    <g className="ia-orbit">
      {[0, 120, 240].map(a => (
        <path key={a} transform={`rotate(${a} 120 80) translate(120 34)`} d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill={GOLD} />
      ))}
    </g>
  </>,
  // A sticky note drops in, gets written on and ticked.
  notes: accent => <>
    <g className="ia-drop">
      <rect x="78" y="28" width="86" height="96" rx="3" fill={accent} />
      <path d="M78 28 H164 V40 H78 Z" fill="#000" opacity=".08" />
      {draw('M90 60 h60', INK, 2.2, 0)}
      {draw('M90 76 h48', INK, 2.2, 1)}
      {draw('M90 92 h54', INK, 2.2, 2)}
      {draw('M120 106 l7 7 l16 -18', '#2E7D32', 3.4, 3)}
    </g>
  </>,
  // Project bars grow on a timeline, a milestone pops, today's line sweeps.
  plan: accent => <>
    <rect className="ia-fade" x="40" y="26" width="160" height="108" rx="6" fill={PAPER} stroke={PAPER_EDGE} />
    {[[52, 60], [80, 70], [100, 56], [128, 48]].map(([x, w], i) => (
      <rect key={i} className="ia-bar" x={x} y={42 + i * 20} width={w} height="11" rx="5.5" fill={i % 2 ? GOLD : accent} style={{ '--k': i } as React.CSSProperties} />
    ))}
    <path className="ia-pop" d="M184 112 l8 8 l-8 8 l-8 -8 Z" fill="#C62828" />
    <rect className="ia-sweep" x="50" y="32" width="2" height="96" fill="#B8892E" />
  </>,
  // A letter slides into its envelope, the flap closes, a gold wax seal.
  mail: accent => <>
    <rect className="ia-letter" x="88" y="44" width="64" height="60" rx="2" fill={PAPER} stroke={PAPER_EDGE} />
    <rect x="70" y="68" width="100" height="64" rx="4" fill={accent} />
    <path d="M70 132 L120 96 L170 132 Z" fill="#000" opacity=".12" />
    <path className="ia-flap" d="M70 68 L120 104 L170 68 Z" fill={accent} stroke="#000" strokeOpacity=".15" />
    <g className="ia-stamp"><circle cx="120" cy="102" r="9" fill="#C62828" /><circle cx="120" cy="102" r="5" fill="none" stroke={GOLD} strokeWidth="1.6" /></g>
  </>,
  // Brush strokes paint themselves, paint dots pop.
  draw: accent => <>
    {draw('M50 110 C70 60 100 50 120 80 S170 120 190 60', accent, 8, 0)}
    {draw('M60 60 C90 40 110 120 150 100 S180 40 196 46', '#D4A843', 5, 1)}
    {draw('M86 128 q30 -18 60 0', '#5FB8E8', 4, 2)}
    {[[70, 36, '#E25C5C'], [176, 120, '#5FC79A'], [196, 86, '#8C9CF0']].map(([x, y, c], i) => (
      <circle key={i} className="ia-pop" cx={x as number} cy={y as number} r="6" fill={c as string} style={{ '--k': i } as React.CSSProperties} />
    ))}
  </>,
  // A form's boxes get ticked one by one, the send button glows.
  form: accent => <>
    <rect className="ia-fade" x="62" y="20" width="116" height="120" rx="6" fill={PAPER} stroke={PAPER_EDGE} />
    {[0, 1, 2].map(i => <g key={i}>
      <rect x="74" y={36 + i * 26} width="14" height="14" rx="3" fill="#fff" stroke="#B3AA95" />
      <rect className="ia-type" x="96" y={41 + i * 26} width={i === 1 ? 52 : 66} height="5" rx="2.5" fill="#C9BFA8" style={{ '--k': i } as React.CSSProperties} />
      {draw(`M76 ${43 + i * 26} l4 4 l8 -9`, accent, 2.6, i)}
    </g>)}
    <rect className="ia-glow" x="92" y="116" width="56" height="14" rx="7" fill={GOLD} />
  </>,
  // A photo develops: sky, sun rising, hills, then the shutter flash.
  image: accent => <>
    <rect x="52" y="26" width="136" height="104" rx="6" fill="#fff" />
    <rect x="58" y="32" width="124" height="92" rx="3" fill="#9CC9F0" />
    <circle className="ia-sun" cx="150" cy="62" r="11" fill={GOLD} />
    <path className="ia-hill" d="M58 124 V92 L92 62 L120 92 L144 74 L182 104 V124 Z" fill={accent} />
    <path className="ia-hill h2" d="M58 124 V108 Q110 92 182 114 V124 Z" fill="#2E5E3A" />
    <rect className="ia-flash" x="52" y="26" width="136" height="104" rx="6" fill="#fff" />
  </>,
};

/** The default for any app without its own scene: its badge appears in a gold ring that draws itself. */
const DEFAULT = (accent: string, badge: string) => <>
  {draw('M120 34 a46 46 0 1 1 -0.1 0', GOLD, 4, 0)}
  <circle className="ia-orb" cx="120" cy="80" r="36" fill={accent} opacity=".25" />
  <text className="ia-pop" x="120" y="94" textAnchor="middle" fontFamily="var(--display)" fontWeight="800" fontSize="40" fill={GOLD}>{badge}</text>
</>;

export function IntroScene({ app, accent, badge }: { app: string; accent: string; badge: string }) {
  return (
    <svg className="intro-art" viewBox="0 0 240 160" aria-hidden="true">
      {(SCENES[app] ?? DEFAULT)(accent, badge)}
    </svg>
  );
}

/** The apps that have their own scene (the rest use the default). */
export const SCENE_APPS = Object.keys(SCENES);
