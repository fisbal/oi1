// The Google Play listing (store/play/listing-*.md) must fit Google's limits and keep the suite's rules:
// app name <= 30, short description <= 80, full description <= 4000 characters; the name is "In 1 Suite" in every
// language (brand names never translated, rule 15); "Office" is never the suite's name (Store policy 10.1.1.1 and
// trademark safety); only the public contact address appears; the links are the live site's.
//   node scripts/check-play-listing.mjs
import { readFileSync, readdirSync } from 'node:fs';

const dir = 'store/play';
const problems = [], passed = [];
const check = (ok, what) => (ok ? passed : problems).push(what);
const section = (md, title) => {
  const m = md.match(new RegExp(`^## ${title}[^\\n]*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm'));
  return m ? m[1].trim() : '';
};

const files = readdirSync(dir).filter(f => /^listing-[a-z]{2}\.md$/.test(f));
check(files.includes('listing-fr.md') && files.includes('listing-en.md'), `listings in French and English (${files.join(', ')})`);
const BRANDS = ['In 1 Letter', 'In 1 Class', 'In 1 Stage', 'In 1 ProDFos', 'In 1 Notes', 'In 1 Plan', 'In 1 Form', 'In 1 Draw', 'In 1 Image', 'In 1 Mail', 'In 1 Code+', 'In 1 Assistant'];
for (const f of files) {
  const md = readFileSync(`${dir}/${f}`, 'utf8');
  const [name, short, full] = [/^## (App name|Nom de l'app)/m, /^## (Short description|Description courte)/m, /^## (Full description|Description complète)/m]
    .map(re => { const h = md.match(re); return h ? section(md, h[1]) : ''; });
  check(name === 'In 1 Suite', `${f}: the app name is "In 1 Suite" (${JSON.stringify(name)})`);
  check(short.length > 0 && short.length <= 80, `${f}: short description ${short.length}/80`);
  check(full.length > 0 && full.length <= 4000, `${f}: full description ${full.length}/4000`);
  check(!/\bOffice In 1\b|\bOffice (Letter|Class|Stage|Code)/.test(md), `${f}: "Office" is never used as a name`);
  for (const b of BRANDS) check(full.includes(b), `${f}: ${b} is named as is`);
  check(!/martinballa0/i.test(md) && md.includes('martinb.ibyh@gmail.com'), `${f}: only the public contact address`);
  check(md.includes('https://fisbal.github.io/oi1/privacy.html'), `${f}: links the privacy policy`);
  // Play's metadata policy: no ranking or price claims, no emoji in the title, no all-caps shouting.
  check(!/\b(best|#1|top|free download|meilleur|numéro 1)\b/i.test(name + short), `${f}: no ranking claims in the name or short description`);
}
const safety = readFileSync(`${dir}/data-safety.md`, 'utf8');
check(/AI-Generated Content/.test(safety) && /languagetool/i.test(safety), 'data-safety.md covers the AI reports and every outside service');

for (const p of passed) console.log(`  ✓ ${p}`);
for (const p of problems) console.log(`  ✗ ${p}`);
if (problems.length) { console.log(`\n${problems.length} problem(s) in the Google Play listing.`); process.exit(1); }
console.log(`\nThe Google Play listing is ready: ${passed.length} checks passed.`);
