// A date's own pattern from an Excel file (yyyy-mm-dd, dd/mm/yyyy) is shown and saved the same way, not as the
// American m/d/yyyy (found in the public-readiness review, 2026-12-15).
import { describe, expect, it } from 'vitest';
import { formatCode, styleFromCode } from '../xlsx';
import { display } from '../sheet';
import { dateSerial } from '../formula';

describe('date patterns from files', () => {
  it('keeps yyyy-mm-dd, also when Excel escapes the dashes or adds a locale', () => {
    for (const code of ['yyyy-mm-dd', 'yyyy\\-mm\\-dd', '[$-409]yyyy-mm-dd']) {
      const st = styleFromCode(165, code);
      expect(st).toMatchObject({ format: 'date', dateCode: 'yyyy-mm-dd' });
      expect(formatCode(st, 'CAD')).toBe('yyyy-mm-dd');
    }
  });
  it('shows the date in that pattern', () => {
    const v = dateSerial(new Date(2026, 0, 2));
    expect(display(v, { format: 'date', dateCode: 'yyyy-mm-dd' }, 'fr', 'CAD')).toBe('2026-01-02');
    expect(display(v, { format: 'date', dateCode: 'dd/mm/yyyy' }, 'en', 'CAD')).toBe('02/01/2026');
  });
  it('leaves built-in and unusual dates as they were', () => {
    expect(styleFromCode(14, undefined).dateCode).toBeUndefined();
    expect(styleFromCode(200, 'mmmm yyyy').dateCode).toBeUndefined();
    expect(formatCode({ format: 'date' }, 'CAD')).toBe('m/d/yyyy');
  });
});
