// Performance budget (rule 11, "quick app start"): the script loaded before the first screen must stay small.
// Alex Russell's 2024 budget for an app to load in 3 s on a typical phone is 365 KiB of compressed JavaScript in
// all; Office In 1's start script is 276 KB after PR #163 (it was 577 KB). The budget leaves room to grow a little,
// and fails a PR that puts a big library or all the languages back into the start.
// Run after `npm run build`:  node scripts/check-budget.mjs
import { readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const BUDGET_GZIP_KB = 320;
const BUDGET_CSS_GZIP_KB = 40;
const html = readFileSync('dist/index.html', 'utf8');
let failed = 0;
for (const [, file] of html.matchAll(/(?:src|href)="\.?\/?(assets\/[^"]+\.(js|css))"/g)) {
  const raw = statSync(`dist/${file}`).size;
  const gz = gzipSync(readFileSync(`dist/${file}`), { level: 9 }).length;
  const limit = file.endsWith('.css') ? BUDGET_CSS_GZIP_KB : BUDGET_GZIP_KB;
  const ok = gz / 1024 <= limit;
  if (!ok) failed++;
  console.log(`${ok ? 'ok ' : 'BAD'} ${file}: ${(raw / 1024).toFixed(0)} KB, ${(gz / 1024).toFixed(0)} KB compressed (budget ${limit} KB)`);
}
if (failed) console.log('\nThe start of Office In 1 got heavier: load the new part with import() when it is first needed.');
process.exit(failed ? 1 : 0);
