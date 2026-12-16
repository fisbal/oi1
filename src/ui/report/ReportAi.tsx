// "Report" under an AI answer: pick a reason, add a word if you like, and a mail to the publisher opens ready to
// send. The answer is hidden right away on this device (see reportMail.ts for why every app has it).

import './report.css';

import { useState } from 'react';
import { t, type MessageKey } from '../../shell/i18n';
import { Icon } from '../kit';
import { REPORT_REASONS, remember, reportMailto, type ReportReason } from './reportMail';

/** Where it happened: installed app or web, phone or computer (helps to reproduce the report). */
const where = () => `${/Android/i.test(navigator.userAgent) ? 'Android' : /iPhone|iPad/i.test(navigator.userAgent) ? 'iOS' : 'desktop'}${'__TAURI_INTERNALS__' in window ? ' app' : ' web'}`;

/** The button, and the small form it opens. `onReported` hides the answer in the caller. */
export function ReportAi({ app, answer, onReported, className }: { app: string; answer: string; onReported?: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>('offensive');
  const [note, setNote] = useState('');
  if (!open) {
    return (
      <button type="button" className={`report-ai-btn${className ? ` ${className}` : ''}`} title={t('report.title')} aria-label={t('report.title')} onClick={() => setOpen(true)}>
        <Icon name="flag" size={13} />{t('report.button')}
      </button>
    );
  }
  const send = () => {
    const r = { reason, app, answer, note: note.trim() || undefined, version: where() };
    remember(r);
    const href = reportMailto(r);
    if ('__TAURI_INTERNALS__' in window) {
      // Installed app: the phone's or computer's own mail app opens.
      void import('@tauri-apps/plugin-opener').then(({ openUrl }) => openUrl(href)).catch(() => { location.href = href; });
    } else {
      const a = document.createElement('a');
      a.href = href; a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
    }
    setOpen(false);
    onReported?.();
  };
  return (
    <div className="report-ai" role="dialog" aria-label={t('report.title')}>
      <b>{t('report.title')}</b>
      <div className="report-ai-reasons" role="radiogroup" aria-label={t('report.why')}>
        {REPORT_REASONS.map(r => (
          <label key={r} className={reason === r ? 'on' : ''}>
            <input type="radio" name="report-reason" checked={reason === r} onChange={() => setReason(r)} />
            {t(`report.reason.${r}` as MessageKey)}
          </label>
        ))}
      </div>
      <textarea rows={2} value={note} placeholder={t('report.note')} aria-label={t('report.note')} onChange={e => setNote(e.target.value)} maxLength={500} />
      <p className="report-ai-how">{t('report.how')}</p>
      <div className="report-ai-buttons">
        <button type="button" onClick={() => setOpen(false)}>{t('report.cancel')}</button>
        <button type="button" className="primary" onClick={send}><Icon name="flag" size={13} />{t('report.send')}</button>
      </div>
    </div>
  );
}
