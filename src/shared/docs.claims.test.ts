import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '../..');
const read = (path: string): string => readFileSync(join(root, path), 'utf8');

// DeepL's free Developer plan gives 1,000,000 characters once, in total; the old
// API Free (500,000 a month) can no longer be bought (support.deepl.com, "DeepL API
// plans", read 2026-12-24). No plan gives a free million a month, so the guides name
// no figure, as the options page and the store texts already do.
const guides = [
  'README.md',
  'TUTORIAL.md',
  ...readdirSync(join(root, 'docs/readme')).map((name) => `docs/readme/${name}`),
];
// "million" in the 43 languages, in digits and in words.
const deeplFigure =
  /1[,. ]?000[,. ]?000|500[,. ]?000|\b1M\b|100 ?[万萬만]|mil+[ij]|milh|miljo|milyo|juta|triệu|мил+ион|мільйон|εκατομμ|مليون|میلیون|מיליון|ล้าน|10 (?:লক্ষ|लाख|லட்சம்)/i;

describe('documentation claims', () => {
  it('reads the translated READMEs, so the check below is not vacuous', () => {
    expect(guides.length).toBeGreaterThan(10);
    expect(guides.some((path) => /deepl/i.test(read(path)))).toBe(true);
  });

  it('names no DeepL character allowance', () => {
    const claims = guides.flatMap((path) =>
      read(path)
        .split(/\n(?:\n|(?=[|#-]))/)
        .map((line) => ({ where: `${path}: ${line.slice(0, 60)}`, line }))
        .filter(({ line }) => /deepl/i.test(line) && deeplFigure.test(line))
        .map(({ where }) => where),
    );
    expect(claims).toEqual([]);
  });

  // The history may name the figure to correct it, never announce it as a monthly allowance.
  it('announces no free monthly million in the changelog', () => {
    expect(read('CHANGELOG.md')).not.toMatch(/1,000,000 chars\/month/);
  });

  // The AMO form answers must match what the manifest declares: the optional
  // usage statistics are "technical and interaction data", not "no analytics".
  it('declares the optional usage statistics in the AMO form answers', () => {
    expect(read('manifest.config.ts')).toContain("optional: ['technicalAndInteraction']");
    const answers = read('store/amo/data-collection.txt');
    expect(answers).not.toMatch(/no\s+analytics/i);
    expect(answers).toMatch(/Technical and interaction data: optional/);
  });
});
