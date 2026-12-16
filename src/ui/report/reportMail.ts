// Reporting what an AI wrote (Google Play's AI-Generated Content policy: people must be able to report or flag
// offensive AI output from inside the app, https://support.google.com/googleplay/android-developer/answer/13985936).
// The report is a mail to the publisher, ready to send, with the reason, the app, the version and the answer that
// was reported (cut short); the answer is hidden on this device straight away. Nothing is sent without the person
// pressing Send in their own mail app.

import { SUPPORT_EMAIL } from '../../shell/support';

export type ReportReason = 'offensive' | 'dangerous' | 'wrong' | 'other';
export const REPORT_REASONS: ReportReason[] = ['offensive', 'dangerous', 'wrong', 'other'];

const KEY = 'oi1.aiReports';
const MAX_ANSWER = 1500; // a mailto address must stay short enough for every mail app

export interface AiReport { reason: ReportReason; app: string; answer: string; note?: string; version?: string; at?: string }

/** The mailto: address of the report. */
export function reportMailto(r: AiReport): string {
  const answer = !r.answer.trim() ? '(paste the AI content here / collez ici le contenu de l’IA)'
    : r.answer.length > MAX_ANSWER ? `${r.answer.slice(0, MAX_ANSWER)} […]` : r.answer;
  const body = [
    `Reason / Raison: ${r.reason}`,
    `App: ${r.app}${r.version ? ` · ${r.version}` : ''}`,
    `Date: ${r.at ?? new Date().toISOString()}`,
    r.note ? `\nNote: ${r.note}` : '',
    '\n--- AI answer / Réponse de l’IA ---',
    answer,
  ].join('\n');
  const subject = `[In 1 Suite] AI report / Signalement IA: ${r.reason}`;
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Keeps a short list of what was reported on this device (reason, app, time; never the answer itself). */
export function remember(r: AiReport): void {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown[];
    list.push({ reason: r.reason, app: r.app, at: r.at ?? new Date().toISOString() });
    localStorage.setItem(KEY, JSON.stringify(list.slice(-50)));
  } catch { /* private window */ }
}

export function reportsOnDevice(): number {
  try { return (JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown[]).length; } catch { return 0; }
}
