// In 1 Track, the laps of In 1 Letter (Martin, 2026-12-14). One lap drives the real In 1 Letter on one file of the
// course: it opens the file, types in the middle of it, scrolls through it, saves it as a Word file and opens that
// file again, and it times or counts each step (the scoring is in src/ui/track/score.ts).
//
// The letter being driven is a real <Letter>, the same one a person uses, on a shell of its own: it keeps nothing,
// saves nothing and opens nothing outside the track, so the person's own documents and files are never touched.

import { createRoot, type Root } from 'react-dom/client';
import type { Editor, JSONContent } from '@tiptap/react';
import type { OpenedFile, ShellApi } from '../../shell/contract';
import { holdGrammar } from '../../ui/proof/proof';
import { fidelity, median, type Counts, type CourseEntry, type Lap } from '../../ui/track/score';
import type { TrackDriver, TrackStep } from '../../ui/track/Track';
import type { LetterDoc } from './model';
import Letter from './Letter';

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
/** A lap that takes longer than this has not finished: no one waits two minutes for a letter. */
const LAP_LIMIT_MS = 120_000;
const TYPED = 'The track types this.';

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const hasText = (doc: JSONContent | null) => (doc && JSON.stringify(doc).includes('"text":"') ? 1 : 0);

/** What a letter holds, counted the same way as scripts/track-course.py counts what it writes. */
export function inventory(doc: LetterDoc): Counts {
  const n: Counts = { words: 0, headings: 0, tables: 0, tableRows: 0, tableCells: 0, pictures: 0, listItems: 0, links: 0, boldWords: 0, italicWords: 0, pageBreaks: 0, header: hasText(doc.header), footer: hasText(doc.footer) };
  const walk = (node: JSONContent, inHeading: boolean) => {
    if (node.type === 'heading') n.headings++;
    else if (node.type === 'table') n.tables++;
    else if (node.type === 'tableRow') n.tableRows++;
    else if (node.type === 'tableCell' || node.type === 'tableHeader') n.tableCells++;
    else if (node.type === 'image') n.pictures++;
    else if (node.type === 'listItem') n.listItems++;
    else if (node.type === 'pageBreak') n.pageBreaks++;
    let lastLink = '';
    for (const child of node.content ?? []) {
      if (child.type === 'text') {
        const w = words(child.text ?? '');
        const marks = child.marks ?? [];
        n.words += w;
        // A heading is bold by its style; only what a person made bold or italic in the text counts here.
        if (!inHeading && marks.some(m => m.type === 'bold')) n.boldWords += w;
        if (!inHeading && marks.some(m => m.type === 'italic')) n.italicWords += w;
        // One link is often several pieces of text (a bold word inside it): it counts once.
        const href = String(marks.find(m => m.type === 'link')?.attrs?.href ?? '');
        if (href && href !== lastLink) n.links++;
        lastLink = href;
      } else {
        lastLink = '';
        walk(child, inHeading || node.type === 'heading');
      }
    }
  };
  walk(doc.body, false);
  return n;
}

/** A shell for the letter on the track: everything that would reach the person's files or other tabs does nothing. */
function trackShell(real: ShellApi): ShellApi {
  const kept = new Map<string, string>();
  return {
    openFile: async () => null,
    saveFile: async () => null,
    storage: {
      get: k => kept.get(k) ?? null,
      set: (k, v) => { kept.set(k, v); },
      load: async k => kept.get(`doc:${k}`) ?? null,
      save: async (k, v) => { kept.set(`doc:${k}`, v); },
    },
    cloudOn: () => false,
    autoSave: () => {},
    translator: () => {},
    recent: { list: async () => [], open: async () => null },
    setTitle: () => {},
    onRename: () => {},
    openModule: () => null,
    goHome: () => {},
    tabId: 'track',
    apps: () => real.apps(),
    tabs: () => [],
    showTab: () => {},
    send: async () => false,
    ask: async () => null,
    onAsk: () => () => {},
    notify: () => {},
    onReceive: () => () => {},
    ai: { ready: () => false, ask: () => Promise.reject(new Error('The track has no copilot.')) },
  };
}

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
/** Resolves just after the browser has drawn the next frame, with the time it was drawn. */
const nextPaint = () => new Promise<number>(resolve => {
  requestAnimationFrame(() => {
    const ch = new MessageChannel();
    ch.port1.onmessage = () => resolve(performance.now());
    ch.port2.postMessage(0);
  });
});

class Stopped extends Error {}

/** The Word file of the course as a file a person would have picked. */
export function courseFile(name: string, bytes: ArrayBuffer): OpenedFile {
  return { name, type: DOCX, text: async () => '', arrayBuffer: async () => bytes.slice(0) };
}

async function drive(entry: CourseEntry, bytes: ArrayBuffer, bay: HTMLElement, real: ShellApi, lap: Lap, step: (s: TrackStep) => void, check: () => void, mounted: (r: Root) => void): Promise<void> {
  const [{ readDocx }, { letterToDocx }] = await Promise.all([import('./docx/read'), import('./docx/write')]);

  // 1. Open: from the moment the file is handed to In 1 Letter until its pages are laid out on the screen.
  step('open');
  await nextPaint();
  const read = await readDocx(bytes.slice(0));
  const opened = fidelity(inventory(read), entry.counts);
  lap.fidelityOpen = opened.pct;
  lap.lost = opened.lost.map(l => `open: ${l}`);
  check();
  const t0 = performance.now();
  const root = createRoot(bay);
  mounted(root);
  root.render(<Letter shell={trackShell(real)} file={courseFile(entry.file, bytes)} />);
  // The pages are laid out by the editor's pagination, which says so each time it has measured the text. The letter is
  // open when the text is there and the last layout pass, on that text, is not followed by another one.
  let editor: Editor | null = null;
  let pass: { at: number; pages: number; size: number } | null = null;
  let watched = false, asked = false;
  for (;;) {
    await sleep(40);
    check();
    const now = performance.now();
    const dom = bay.querySelector('.ProseMirror.body-text') as (HTMLElement & { editor?: Editor }) | null;
    editor = dom?.editor ?? null;
    if (!editor) continue;
    const ed = editor;
    const store = ed.storage.pagination;
    if (!watched) {
      watched = true;
      let tell = store.onLayout;
      Object.defineProperty(store, 'onLayout', {
        configurable: true,
        get: () => (r: Parameters<typeof tell>[0]) => { pass = { at: performance.now(), pages: r.pages, size: ed.state.doc.content.size }; tell(r); },
        set: (f: typeof tell) => { tell = f; },
      });
    }
    if (ed.state.doc.textContent.length <= 20) continue;
    // Fonts change where lines break: the layout that counts is the one made with them.
    if (!asked) { asked = true; await document.fonts?.ready; store.relayout(); continue; }
    const last = pass as { at: number; pages: number; size: number } | null;
    if (last && last.size === ed.state.doc.content.size && now - last.at > 600) {
      lap.open = last.at - t0;
      lap.pages = store.layout.enabled ? last.pages : undefined; // a phone shows the letter as one flowing page: no page count there
      break;
    }
  }
  lap.words = editor.storage.characterCount?.words?.() ?? undefined;
  await nextPaint();

  // 2. Typing in the middle of the document. The keys arrive every 100 ms, the pace of a fast typist, whether the app
  // is ready or not, as a person's fingers do: a key's delay runs from when it was struck to when the screen shows it,
  // so an app that is still busy with the last key makes the next one wait, and that wait is counted.
  step('typing');
  const ed = editor;
  ed.commands.focus(Math.floor(ed.state.doc.content.size / 2), { scrollIntoView: true });
  await nextPaint();
  await sleep(700); // the layout pass that follows the move has run: typing starts on a quiet app
  const from = ed.state.selection.from;
  const delays: number[] = [];
  const began = performance.now();
  for (const [i, ch] of [...TYPED].entries()) {
    check();
    const struck = began + i * 100;
    const wait = struck - performance.now();
    if (wait > 0) await sleep(wait);
    ed.commands.insertContent(ch);
    delays.push((await nextPaint()) - struck);
  }
  lap.typing = median(delays);
  // What the track typed is taken out again, so the saved file is the course file.
  ed.commands.deleteRange({ from, to: from + TYPED.length });
  await nextPaint();

  // 3. Scrolling down from the top, a flick of the wheel at each frame: how many frames come on time.
  step('scroll');
  const canvas = bay.querySelector('.canvas') as HTMLElement | null;
  const frames: number[] = [];
  if (canvas) {
    canvas.scrollTop = 0;
    let last = await nextPaint();
    const reach = canvas.scrollHeight - canvas.clientHeight;
    for (let i = 1; i <= 90; i++) {
      canvas.scrollTop = Math.min(reach, i * 160);
      const now = await nextPaint();
      frames.push(now - last);
      last = now;
      if (i % 15 === 0) check();
    }
  }
  lap.scroll = frames.length ? (frames.filter(f => f <= 50).length / frames.length) * 100 : 100;
  lap.fps = frames.length ? Math.round(1000 / (frames.reduce((a, b) => a + b, 0) / frames.length)) : undefined;

  // 4. Save as a Word file, 5. open that file again and count what is still there.
  step('save');
  await nextPaint();
  const now: LetterDoc = { ...read, body: ed.getJSON() };
  const t1 = performance.now();
  const saved = await letterToDocx(now, entry.file.replace(/\.docx$/, ''), 'In 1 Track');
  lap.save = performance.now() - t1;
  check();
  step('check');
  await nextPaint();
  const again = fidelity(inventory(await readDocx(saved)), entry.counts);
  lap.fidelitySave = again.pct;
  lap.lost.push(...again.lost.map(l => `save: ${l}`));
}

/** The driver the track screen uses for In 1 Letter. */
export function letterTrack(real: ShellApi): TrackDriver {
  const base = new URL('track/letter/', document.baseURI).href;
  return {
    app: 'letter',
    appName: 'In 1 Letter',
    base,
    open: (entry, bytes) => { real.openModule('letter', courseFile(entry.file, bytes)); },
    async runLap(entry, bytes, bay, { signal, onStep }) {
      const lap: Lap = { level: entry.id, done: false, bytes: entry.bytes, errors: [] };
      let root: Root | null = null;
      let over = false;
      const check = () => { if (signal.aborted || over) throw new Stopped(); };
      const onError = (e: ErrorEvent | PromiseRejectionEvent) => {
        const text = 'reason' in e ? String((e.reason as Error | undefined)?.message ?? e.reason) : e.message;
        // The browser's own note that a size observer will report at the next frame is not a fault of the app.
        if (text && !/ResizeObserver loop/.test(text) && lap.errors.length < 5) lap.errors.push(text.slice(0, 200));
      };
      window.addEventListener('error', onError);
      window.addEventListener('unhandledrejection', onError);
      let timer = 0;
      // The course text is not the person's: it is never sent to the online grammar check. Spelling stays, on the device.
      const letGo = holdGrammar();
      try {
        const driving = drive(entry, bytes, bay, real, lap, onStep, check, r => { root = r; });
        driving.catch(() => {}); // when the time limit wins, the drive stops at its next step by itself
        await Promise.race([
          driving,
          new Promise<never>((_, reject) => { timer = window.setTimeout(() => reject(new Error('timeout')), LAP_LIMIT_MS); }),
        ]);
        lap.done = true;
      } catch (err) {
        if (err instanceof Stopped || signal.aborted) lap.reason = 'stopped';
        else if ((err as Error).message === 'timeout') lap.reason = 'timeout';
        else { lap.reason = 'error'; lap.errors.push(String((err as Error).message ?? err).slice(0, 200)); }
      } finally {
        over = true;
        letGo();
        window.clearTimeout(timer);
        window.removeEventListener('error', onError);
        window.removeEventListener('unhandledrejection', onError);
        (root as Root | null)?.unmount();
        bay.replaceChildren();
      }
      return lap;
    },
  };
}
