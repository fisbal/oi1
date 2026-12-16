import { describe, expect, it } from 'vitest';
import { SCROLL_BAND, settledScroll } from '../caretScroll';

// The work area runs from 240 (under the ribbon) to 600; a line of text is 20px high.
const area = { top: 240, bottom: 600 };
const line = (caretTop: number) => ({ caretTop, caretBottom: caretTop + 20 });

describe('where the page settles around the cursor', () => {
  it('shows the top of the document when the cursor is on its first lines', () => {
    // Martin, 2026-12-15: back on the first line, the page stopped scrolled 123px with the text against the ribbon.
    expect(settledScroll({ scrollTop: 123, ...area, ...line(241) })).toBe(0);
  });
  it('does not jump to the top when that would put the cursor out of view', () => {
    expect(settledScroll({ scrollTop: 200, ...area, ...line(560) })).toBe(200 + 560 + 20 - (600 - SCROLL_BAND));
  });
  it('keeps a clear band above a line reached while moving up through a long text', () => {
    expect(settledScroll({ scrollTop: 900, ...area, ...line(245) })).toBe(900 - (240 + SCROLL_BAND - 245));
  });
  it('keeps a clear band under a line typed at the bottom', () => {
    expect(settledScroll({ scrollTop: 900, ...area, ...line(590) })).toBe(900 + 590 + 20 - (600 - SCROLL_BAND));
  });
  it('leaves the page alone when the line is comfortably in view', () => {
    expect(settledScroll({ scrollTop: 900, ...area, ...line(400) })).toBeNull();
    expect(settledScroll({ scrollTop: 0, ...area, ...line(300) })).toBeNull();
  });
  it('never scrolls above the top, and keeps what band it can in a very low area', () => {
    expect(settledScroll({ scrollTop: 10, top: 240, bottom: 300, ...line(236) })).toBe(0);
    expect(settledScroll({ scrollTop: 900, top: 240, bottom: 300, ...line(260) })).toBeNull(); // 60px high: a 20px band each side
  });
});
