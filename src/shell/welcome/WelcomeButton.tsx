import { t } from '../i18n';

/** The button that plays it again (apps window and home screen). */
export function WelcomeButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" className="glass-pill welcome-btn" data-testid="welcome-open" title={t('welcome.hint')} onClick={onOpen}>
      <span aria-hidden="true">▶</span> <span>{t('welcome.button')}</span>
    </button>
  );
}
