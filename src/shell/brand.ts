// Brand names (Martin, 2026-11-01, rule 15; apps renamed "Office X" -> "In 1 X" the same day for trademark reasons; the suite itself renamed
// "Office In 1" -> "In 1 Suite" on 2026-12-15, when the Microsoft Store refused a name with "Office" in it, policy 10.1.1.1): "In 1 Suite" and every app's name never change, in any language and
// whatever translates the page. They are written as is, never through t(); src/shell/__tests__/brand.test.ts checks
// that every language keeps them and that the page tells browser translators to leave it alone.
export const SUITE = 'In 1 Suite';
export const BRANDS = [
  SUITE, 'OI1', 'In 1 Letter', 'In 1 Class', 'In 1 Stage', 'In 1 Code+', 'In 1 ProDFos', 'In 1 Assistant',
  'In 1 Notes', 'In 1 Plan', 'In 1 Mail', 'In 1 Draw', 'In 1 Form', 'In 1 Image', 'In 1 AI', 'ProDFos',
] as const;
