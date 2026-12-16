import { describe, expect, it } from 'vitest';
import { REPORT_REASONS, reportMailto } from '../report/reportMail';
import { SUPPORT_EMAIL } from '../../shell/support';
import { t, type MessageKey } from '../../shell/i18n';

describe('reporting an AI answer (Google Play AI-Generated Content policy)', () => {
  it('writes a mail to the publisher with the reason, the app and the answer', () => {
    const m = reportMailto({ reason: 'offensive', app: 'In 1 Letter', answer: 'Une réponse & des accents', note: 'pas bien' });
    expect(m.startsWith(`mailto:${SUPPORT_EMAIL}?subject=`)).toBe(true);
    const body = decodeURIComponent(m.split('&body=')[1]);
    expect(body).toContain('offensive');
    expect(body).toContain('In 1 Letter');
    expect(body).toContain('Une réponse & des accents');
    expect(body).toContain('pas bien');
  });
  it('keeps the mail short enough for every mail app', () => {
    const m = reportMailto({ reason: 'other', app: 'x', answer: 'a'.repeat(20000) });
    expect(m.length).toBeLessThan(4000);
  });
  it('asks to paste the content when there is no answer (the link on the home screen)', () => {
    expect(decodeURIComponent(reportMailto({ reason: 'other', app: 'In 1 Suite', answer: '' }))).toMatch(/paste/);
  });
  it('has four reasons, each named in English', () => {
    expect(REPORT_REASONS).toHaveLength(4);
    for (const r of REPORT_REASONS) expect(t(`report.reason.${r}` as MessageKey)).not.toMatch(/^report\./);
  });
});
