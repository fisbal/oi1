// Where a text area scrolls to when the keyboard moves the cursor, the same in every app of the suite (Martin, 2026-12-15:
// back on the first line of a letter, the text stopped right against the ribbon and looked hidden under it; In 1 Notes
// and In 1 Mail did the same, and in Notes the line even went under the bar that stays at the top).
//  - The line being typed keeps a clear band above and below it, counted from under any bar that stays stuck at the top.
//  - When the top of the text can be shown with the cursor still in view, the page goes all the way up, so the first
//    line sits under its top margin, as when the document is opened.
// Ctrl+Home, the arrows and Page Up are moved and scrolled by the browser itself, without the editor's own scrolling, so
// the page is also settled after every key that moved the cursor or changed the text.
import type { EditorView } from '@tiptap/pm/view';

export const SCROLL_BAND = 48; // px kept clear between the cursor's line and the edges of the work area
const NEAR_TOP = 240;          // within this much scrolling of the top, the top itself is shown when the cursor allows it

/** The nearest box that scrolls up and down around the text. */
export function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let c = el.parentElement; c && c !== document.body; c = c.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(c).overflowY) && c.scrollHeight > c.clientHeight + 1) return c;
  }
  return null;
}

/** Where the scroller should be for a cursor at caretTop..caretBottom (viewport px); null when it is fine as it is. */
export function settledScroll(at: { scrollTop: number; top: number; bottom: number; caretTop: number; caretBottom: number }, band = SCROLL_BAND): number | null {
  const room = Math.min(band, Math.max(0, (at.bottom - at.top - (at.caretBottom - at.caretTop)) / 2)); // a very low area keeps what band it can
  if (at.scrollTop > 0 && at.scrollTop <= NEAR_TOP && at.caretBottom + at.scrollTop <= at.bottom - room) return 0;
  if (at.caretTop < at.top + room) return Math.max(0, at.scrollTop - (at.top + room - at.caretTop));
  if (at.caretBottom > at.bottom - room) return at.scrollTop + (at.caretBottom - (at.bottom - room));
  return null;
}

function settle(view: EditorView, key: boolean) {
  const head = view.state.selection.head, doc = view.state.doc;
  const run = () => {
    // Only while the person is typing there: text put in by the app itself (the summary In 1 Notes writes after
    // listening, a search hit) leaves the page where the app showed it.
    if (view.isDestroyed || !view.hasFocus()) return;
    if (key && view.state.selection.head === head && view.state.doc === doc) return; // a key that moved nothing (Ctrl+C, Shift): the page stays where the reader put it
    const scroller = scrollerOf(view.dom);
    if (!scroller) return;
    const box = scroller.getBoundingClientRect();
    let top = box.top;
    for (const child of scroller.children) { // a bar stuck at the top covers what scrolls under it
      if (getComputedStyle(child).position === 'sticky') { const r = child.getBoundingClientRect(); if (r.top <= box.top + 1 && r.bottom > top && r.bottom < box.top + box.height / 2) top = r.bottom; }
    }
    const caret = view.coordsAtPos(view.state.selection.head);
    const to = settledScroll({ scrollTop: scroller.scrollTop, top, bottom: Math.min(box.bottom, window.innerHeight), caretTop: caret.top, caretBottom: caret.bottom });
    if (to !== null && Math.abs(to - scroller.scrollTop) >= 1) scroller.scrollTop = to;
  };
  if (!key) queueMicrotask(run); // right after the editor's own scrolling, before the screen is drawn: one move, no jump
  requestAnimationFrame(() => requestAnimationFrame(run));
  window.setTimeout(run, 160); // after the browser's own scrolling, which can come later than two frames
}

/** Editor props that keep the cursor's line clear of the edges. Spread them into a TipTap editor's editorProps. */
export const caretScrollProps = {
  handleScrollToSelection: (view: EditorView) => { settle(view, false); return false; }, // the editor still does its own scrolling first
  handleKeyDown: (view: EditorView) => { settle(view, true); return false; },
};
