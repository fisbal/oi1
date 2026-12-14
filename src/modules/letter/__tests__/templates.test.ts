import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Editor } from '@tiptap/core';
import { letterExtensions } from '../setup';
import { CV_TEMPLATES } from '../templates/cv';
import { LETTERS, LETTER_CATS, letterText } from '../templates/letters';
import { FIELD_COLOR, fieldList, milDate, fieldsIn, fillFields, isEmptyDoc, markupToDoc, selectNextField } from '../templates/markup';
import { loadProfile, profileKeyOf, profileValues, rememberValues } from '../templates/profile';
import { THEMES } from '../themes';
import { loadAllLanguages } from '../../../shell/i18n';

const editorWith = (src: string) => new Editor({ extensions: letterExtensions('body'), content: { type: 'doc', content: markupToDoc(src, '30 octobre 2026') } });

afterEach(() => localStorage.clear());

describe('letter templates', () => {
  it('has more than 20 professional letters in every category, each in French and English', () => {
    expect(LETTERS.filter(l => l.cat !== 'perso').length).toBeGreaterThanOrEqual(20);
    for (const cat of LETTER_CATS) expect(LETTERS.some(l => l.cat === cat)).toBe(true);
    expect(new Set(LETTERS.map(l => l.id)).size).toBe(LETTERS.length);
    for (const l of LETTERS) {
      expect(l.fr.trim(), l.id).not.toBe('');
      expect(l.en.trim(), l.id).not.toBe('');
      expect(Object.keys(l.title).sort()).toEqual(['de', 'en', 'es', 'fr', 'pt']);
    }
  });

  it('has 20 CVs, each on a theme that exists', () => {
    expect(CV_TEMPLATES).toHaveLength(20);
    for (const c of CV_TEMPLATES) {
      expect(THEMES.some(th => th.id === c.theme), c.id).toBe(true);
      expect(c.fr).toMatch(/^# \[Prénom Nom\]/);
      expect(c.en).toMatch(/^# \[First and last name\]/);
    }
    // The bilingual CV titles each section in both languages.
    expect(CV_TEMPLATES.find(c => c.id === 'cvBilingual')!.fr).toContain('## Profil · Profile');
  });

  it('turns every template into a document the editor accepts', () => {
    for (const tpl of [...LETTERS, ...CV_TEMPLATES]) {
      for (const lang of ['fr', 'en'] as const) {
        const ed = editorWith(tpl[lang]);
        expect(ed.getText().length, `${tpl.id} ${lang}`).toBeGreaterThan(40);
        expect(ed.getText(), `${tpl.id} ${lang}`).not.toContain('{date}');
        expect(ed.getText(), `${tpl.id} ${lang}`).not.toContain('{mdate}');
        ed.destroy();
      }
    }
  });
});

describe('military letters (DND/CAF norms)', () => {
  const mil = LETTERS.filter(l => l.cat === 'mil');
  it('mark the security classification at the top and the bottom (A-AD-121-C01/FP-000)', () => {
    // Letters to civilians, and the grievance (its own PROTECTED B marking), are not memos.
    for (const l of mil.filter(x => !['unitThanks', 'grievance', 'reservistLeave', 'reservistThanks', 'coEmployer'].includes(x.id))) {
      expect(l.fr.startsWith('[NON CLASSIFIÉ'), l.id).toBe(true);
      expect(l.fr.trimEnd().endsWith('PROTÉGÉ B]'), l.id).toBe(true);
      expect(l.en.startsWith('[UNCLASSIFIED'), l.id).toBe(true);
      expect(l.en.trimEnd().endsWith('PROTECTED B]'), l.id).toBe(true);
    }
  });
  it('write memos with a file number, the short date, the subject in capitals and a distribution list', () => {
    const memo = LETTERS.find(l => l.id === 'memo')!;
    expect(memo.fr).toMatch(/\[Numéro de dossier\] \(\[suffixe du rédacteur\]\)\n\{mdate\}/);
    expect(memo.fr).toContain('! OBJET : [Objet]');
    expect(LETTERS.find(l => l.id === 'leaveSick')!.fr).toContain('! DEMANDE DE CONGÉ – CONGÉ DE MALADIE – [Grade, initiales, nom, NM]');
    expect(memo.fr).toContain('Réf. : A. ');
    expect(memo.fr).toMatch(/Liste de distr\.\n\nExécution\n/);
    expect(memo.en).toMatch(/Refs: A\. /);
    expect(memo.en).toMatch(/Distribution List\n\nAction\n/);
    expect(memo.en).not.toMatch(/From:|Expéditeur/);
  });
  it('offer every kind of leave of the CF Leave Policy Manual (30), each citing it and enclosing the right form', () => {
    const leave = mil.filter(l => l.group === 'leave');
    expect(leave.length).toBeGreaterThanOrEqual(30);
    for (const l of leave) {
      expect(l.fr, l.id).toContain('A-PP-005-LVE/AG-001');
      expect(l.fr, l.id).toMatch(/\n5060-1 \(/);
      expect(l.fr, l.id).toMatch(/P\. j\. : Formulaire (CF 100|DND 6029|DND 2268|DND 2393)/);
      expect(l.fr, l.id).toContain('3. Continuité des opérations.');
      expect(l.en, l.id).toMatch(/Encl: Form (CF 100|DND 6029|DND 2268|DND 2393)/);
    }
    expect(LETTERS.find(l => l.id === 'leaveLwop')!.fr).toContain('Formulaire DND 6029');
    expect(leave.map(l => l.title.fr).join(' ')).toMatch(/maladie.*/i);
  });
  it('dates memos the DND way: 14 Dec 26, 5 déc 26', () => {
    expect(milDate('en', new Date(2026, 11, 14))).toBe('14 Dec 26');
    expect(milDate('fr', new Date(2026, 11, 5))).toBe('5 déc 26');
    expect(milDate('fr-CA', new Date(2030, 7, 1))).toBe('1 août 30');
  });
});

describe('administrative and government letters (Government of Canada norms)', () => {
  // Forms such as the power of attorney or the solemn declaration (title line first) are not letters.
  const pro = LETTERS.filter(l => (l.cat === 'admin' || l.cat === 'gov') && !l.fr.startsWith('# '));
  it('use the OQLF / Translation Bureau layout in French and the Language Portal full block in English', () => {
    for (const l of pro) {
      expect(l.fr, l.id).toContain('> [Ville], le {date}');
      expect(l.fr, l.id).toContain('! Objet : ');
      expect(l.fr, l.id).not.toContain("l'expression de mes salutations");
      expect(l.en, l.id).toMatch(/\n\{date\}\n/);
      expect(l.en, l.id).not.toMatch(/Dear Sir or Madam|To whom it may concern/i);
      // Salutation with a colon, then the subject line under it.
      expect(l.en, l.id).toMatch(/\nDear [^\n]+:\n\n! Subject: /);
    }
  });
});

describe('International norm (users outside Canada)', () => {
  it('drops every Canadian reference, postal format and marking from every letter', () => {
    for (const l of LETTERS) {
      for (const lang of ['fr', 'en'] as const) {
        const w = letterText(l, lang, 'world');
        expect(w, `${l.id} ${lang}`).not.toMatch(/A-PP-005|ORFC|QR&O|DOAD|DAOD|CF 100|DND \\d|5060-1|5080-1|défense nationale|Defence Act|dédommagement|Compensation for Employers|PROTÉGÉ|PROTECTED|\[Province\]|\[Prov\.\]|Forces armées canadiennes|Canadian Armed Forces|K1A 0A6|R\.S\.C\.|L\.R\.C\.|Revenu Québec|Canada Evidence|Loi sur la preuve/);
        expect(w.replace(/\{m?date\}/g, '').trim().length, l.id).toBeGreaterThan(40);
      }
    }
  });
  it('keeps the Canadian norm by default, and Canada changes nothing', () => {
    for (const l of LETTERS) expect(letterText(l, 'fr')).toBe(l.fr);
    const sick = LETTERS.find(l => l.id === 'leaveSick')!;
    expect(letterText(sick, 'fr', 'world')).toContain('Réf. : [Règlement ou directive applicable sur les congés]\n');
    expect(letterText(sick, 'en', 'world')).toContain('In accordance with the reference, I request');
    const job = LETTERS.find(l => l.id === 'job')!;
    expect(letterText(job, 'en', 'world')).toContain('Dear [Ms./Mr. Last name],');
    expect(letterText(job, 'fr', 'world')).toContain('[Code postal] [Ville]\n[Pays]');
  });
});

describe('template markup', () => {
  it('reads headings, bold, right-aligned, bullets and the signature line', () => {
    const doc = markupToDoc('# MEMO\n## 1. Situation\n! Subject: [subject]\n> {date}\n- one\n- two\n\n---\n[Name]', '30 October 2026');
    expect(doc.map(n => n.type)).toEqual(['heading', 'heading', 'paragraph', 'paragraph', 'bulletList', 'paragraph', 'paragraph']);
    expect(doc[0].attrs).toEqual({ level: 1 });
    expect(doc[2].content![0].marks).toEqual([{ type: 'bold' }]);
    expect(doc[2].content![1].marks).toEqual([{ type: 'bold' }, { type: 'highlight', attrs: { color: FIELD_COLOR } }]);
    expect(doc[3].attrs!.textAlign).toBe('right');
    expect(doc[3].content![0].text).toBe('30 October 2026');
    expect(doc[4].content).toHaveLength(2);
    expect(doc[6].attrs!.borders.top.w).toBe(0.75);
  });

  it('lists the fields once each and fills every copy of one', () => {
    const ed = editorWith('Dear [Name],\n\nThanks, [Name], for [reason].');
    expect(fieldList(ed.state.doc)).toEqual([{ label: 'Name', count: 2 }, { label: 'reason', count: 1 }]);
    expect(fillFields(ed, { Name: 'Ana', reason: '  ' })).toBe(2);
    expect(ed.getText({ blockSeparator: '\n' })).toBe('Dear Ana,\n\nThanks, Ana, for [reason].');
    // Filled words lose the yellow; the field left keeps it.
    let yellow = '';
    ed.state.doc.descendants(n => { if (n.isText && n.marks.some(m => m.type.name === 'highlight')) yellow += n.text; });
    expect(yellow).toBe('[reason]');
    ed.destroy();
  });

  it('selects the next field after the cursor, then wraps around', () => {
    const ed = editorWith('[a] and [b]');
    const [a, b] = fieldsIn(ed.state.doc);
    expect(selectNextField(ed)).toBe(true);
    expect(ed.state.selection.from).toBe(a.from);
    selectNextField(ed);
    expect([ed.state.selection.from, ed.state.selection.to]).toEqual([b.from, b.to]);
    selectNextField(ed);
    expect(ed.state.selection.from).toBe(a.from);
    // What gets typed over a field is not yellow.
    const { from, to } = ed.state.selection;
    expect(ed.view.someProp('handleTextInput', f => f(ed.view, from, to, 'x', () => ed.state.tr))).toBe(true);
    expect(ed.state.doc.firstChild!.firstChild!.marks).toEqual([]);
    ed.destroy();
  });
});

describe('a new letter', () => {
  beforeAll(loadAllLanguages);
  it('counts as empty with only its "Untitled letter" heading, so a template replaces it', () => {
    const ed = new Editor({ extensions: letterExtensions('body'), content: { type: 'doc', content: [{ type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Lettre sans titre' }] }, { type: 'paragraph' }] } });
    expect(isEmptyDoc(ed)).toBe(true);
    ed.commands.insertContent(' and more');
    expect(isEmptyDoc(ed)).toBe(false);
    ed.destroy();
  });
});

describe('My info', () => {
  it('knows the same detail under its French and English names', () => {
    expect(profileKeyOf('Prénom Nom')).toBe('name');
    expect(profileKeyOf('first and last name')).toBe('name');
    expect(profileKeyOf('Grade')).toBe('rank');
    expect(profileKeyOf('reason')).toBeNull();
  });

  it('remembers filled details and fills them in the next letter, combined fields too', () => {
    rememberValues({ 'Prénom Nom': 'Martin B.', Grade: 'Sgt', reason: 'x' });
    expect(loadProfile()).toEqual({ name: 'Martin B.', rank: 'Sgt' });
    expect(profileValues(['First and last name', 'Rank Name', 'Phone'])).toEqual({ 'First and last name': 'Martin B.', 'Rank Name': 'Sgt Martin B.' });
  });
});
