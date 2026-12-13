import { describe, expect, it } from 'vitest';
import { printPage } from '../render';

describe('printPage', () => {
  it('keeps the page and its style but nothing that can run (a converted page can come from any file)', () => {
    printPage('<!doctype html><html lang="fr"><head><title>Ma lettre</title><style>.cv-doc{color:red}</style></head>'
      + '<body><main class="cv-doc"><p>Bonjour</p><img src="x" onerror="window.hacked=1"><script>window.hacked=2</script></main></body></html>');
    const frame = document.querySelector('iframe')!;
    const doc = frame.contentDocument!;
    expect(doc.title).toBe('Ma lettre');
    expect(doc.documentElement.lang).toBe('fr');
    expect(doc.querySelector('style')!.textContent).toContain('.cv-doc{color:red}');
    expect(doc.body.textContent).toContain('Bonjour');
    expect(doc.querySelector('main.cv-doc')).not.toBeNull();
    expect(doc.querySelector('script')).toBeNull();
    expect(doc.querySelector('img')!.getAttribute('onerror')).toBeNull();
    frame.remove();
  });
});
