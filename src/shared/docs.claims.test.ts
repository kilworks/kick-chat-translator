import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '../..');
const read = (path: string): string => readFileSync(join(root, path), 'utf8');

// DeepL API Free (500,000 characters a month) can no longer be subscribed, and
// no current plan gives a million a month. The options page and the store
// texts already name no figure; the READMEs and the guide promised one.
const guides = [
  'README.md',
  'TUTORIAL.md',
  ...readdirSync(join(root, 'docs/readme')).map((name) => `docs/readme/${name}`),
];
const deeplFigure = /1[,. ]?000[,. ]?000|500[,. ]?000|\b1M\b|100 ?万/;

describe('documentation claims', () => {
  it('reads the translated READMEs, so the check below is not vacuous', () => {
    expect(guides.length).toBeGreaterThan(10);
    expect(guides.some((path) => /deepl/i.test(read(path)))).toBe(true);
  });

  it('names no DeepL character allowance', () => {
    const claims = guides.flatMap((path) =>
      read(path)
        .split('\n')
        .map((line, i) => ({ where: `${path}:${i + 1}`, line }))
        .filter(({ line }) => /deepl/i.test(line) && deeplFigure.test(line))
        .map(({ where }) => where),
    );
    expect(claims).toEqual([]);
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
