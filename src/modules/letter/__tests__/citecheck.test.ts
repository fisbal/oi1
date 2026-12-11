import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { Editor, type JSONContent } from '@tiptap/core';
import { letterExtensions } from '../setup';
import { addRefs, analyze, applyEdits } from '../analysis';
import { WHY_KEYS, whyOf } from '../anaWhy';

const p = (text: string): JSONContent => ({ type: 'paragraph', content: [{ type: 'text', text }] });
const h = (level: number, text: string): JSONContent => ({ type: 'heading', attrs: { level }, content: [{ type: 'text', text }] });
// Each editor is destroyed after its test: a live one keeps a DOM timer that would fire after jsdom is gone.
const made: Editor[] = [];
const ed = (content: JSONContent[]) => { const e = new Editor({ extensions: letterExtensions('body'), content: { type: 'doc', content } }); made.push(e); return e; };
afterEach(() => { for (const e of made.splice(0)) e.destroy(); });
const keys = (e: Editor, cite: 'apa' | 'authorYear' | 'numeric' = 'apa') => analyze(e.state.doc, { lang: 'fr', cite }).filter(f => f.key.startsWith('ana.c.'));

const refs = [
  h(1, 'Références'),
  p('Bernier, L. (2018). La négociation au travail. Presses de l’Université Laval.'),
  p('Durand, C., & Roy, M. (2020). Les équipes multiculturelles. Revue de gestion, 12(3), 45–60.'),
  p('Gagnon, P. (2015). Une source jamais citée. Boréal.'),
];

describe('citations against the references (APA 7 §8.4, §8.17, §9.44)', () => {
  it('finds a citation without its reference, a wrong year and an entry never cited', () => {
    const e = ed([
      p('Selon Bernier (2018), la négociation demande de l’écoute. Les équipes changent (Durand et Roy, 2021; Tremblay, 2019).'),
      ...refs,
    ]);
    const f = keys(e);
    expect(f.find(x => x.key === 'ana.c.noRef')?.vars?.cite).toBe('Tremblay, 2019');
    expect(f.find(x => x.key === 'ana.c.year')?.vars).toMatchObject({ who: 'Durand', cited: '2021', listed: '2020' });
    expect(f.filter(x => x.key === 'ana.c.unused').map(x => x.vars?.who)).toEqual(['Gagnon']);
    expect(f.some(x => x.key === 'ana.c.order')).toBe(false);
  });

  it('says nothing when every citation and entry match', () => {
    const e = ed([p('Ainsi, Bernier (2018) montre que les équipes (Durand & Roy, 2020) et Gagnon (2015) se rejoignent.'), ...refs]);
    expect(keys(e)).toEqual([]);
  });

  it('ignores sentence words, months and acronyms before a year in brackets', () => {
    const e = ed([p('En (2019), la COVID (2020) et Janvier (2021) ont changé Bernier (2018), Durand et Roy (2020), Gagnon (2015).'), ...refs]);
    expect(keys(e)).toEqual([]);
  });

  it('three authors or more: "et al." from the first time, fixed as a tracked change', () => {
    const e = ed([p('La motivation au travail (Herzberg, Mausner, & Snyderman, 1959) dépend de deux facteurs.')]);
    const f = keys(e).find(x => x.key === 'ana.c.etAl')!;
    expect(f.vars?.right).toBe('Herzberg et al.');
    applyEdits(e, f.edits!);
    expect(e.getText()).toContain('Herzberg et al.');
    const narrative = ed([p('Herzberg, Mausner et Snyderman (1959) parlent de deux facteurs.')]);
    expect(keys(narrative).find(x => x.key === 'ana.c.etAl')?.vars?.right).toBe('Herzberg et al.');
    // Harvard and the numeric norms keep their own rules.
    expect(keys(ed([p('(Herzberg, Mausner, & Snyderman, 1959)')]), 'numeric')).toEqual([]);
  });

  it('puts the references back in A to Z order', () => {
    const e = ed([p('Bernier (2018), Durand et Roy (2020) et Gagnon (2015).'), refs[0], refs[3], refs[1], refs[2]]);
    const f = keys(e).find(x => x.key === 'ana.c.order')!;
    expect(f.action).toBe('refs');
    addRefs(e, f.refs!, 'fr');
    expect(keys(e)).toEqual([]);
    expect(e.getText().indexOf('Bernier, L.')).toBeLessThan(e.getText().indexOf('Gagnon, P.'));
  });
});

describe('"Pourquoi ?": the rule behind each remark', () => {
  it('explains every remark the analysis can make, in the five languages', () => {
    // Every remark the code can make has its explanation (a new remark without one fails here).
    const code = ['analysis.ts', 'normCheck.ts'].map(f => readFileSync(`src/modules/letter/${f}`, 'utf8')).join('\n');
    const made = new Set([...code.matchAll(/'(ana\.(?:[a-z]\.)?[a-zA-Z]+)'/g)].map(m => m[1]).filter(k => !/^ana\.(how|where|g)\./.test(k)));
    expect(made.size).toBeGreaterThan(30);
    for (const k of made) expect(WHY_KEYS, k).toContain(k);
    for (const k of WHY_KEYS) for (const lang of ['fr', 'en', 'es', 'pt', 'de']) expect(whyOf(k, lang)!.length).toBeGreaterThan(40);
    for (const k of ['ana.c.etAl', 'ana.c.noRef', 'ana.c.year', 'ana.c.unused', 'ana.c.order', 'ana.spell', 'ana.frSpace', 'ana.noYear', 'ana.n.hanging', 'ana.m.direct']) expect(WHY_KEYS).toContain(k);
    expect(whyOf('ana.c.etAl', 'fr')).toMatch(/§8\.17/);
  });
});
