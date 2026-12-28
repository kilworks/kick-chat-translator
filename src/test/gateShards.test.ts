// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

/** What `run-gates.mjs --list` says it would run: one `[name, command line]` per gate. */
const list = (...args: string[]): [string, string][] =>
  execFileSync(process.execPath, ['test/e2e/run-gates.mjs', '--list', ...args], { cwd: ROOT, encoding: 'utf8' })
    .trim()
    .split('\n')
    .map((l) => l.split('\t') as [string, string]);

const all = list().map(([name]) => name);
const shards = (n: number) => Array.from({ length: n }, (_, i) => list('--shard', `${i + 1}/${n}`));

/** Gates that open what another one wrote: they must land on the same machine, after it. */
const TOGETHER = [
  ['snapshot', 'names'],
  ['snapshot', 'rtl-surfaces'],
  ['snapshot', 'da-surfaces'],
  ['snapshot', 'boundaries'],
  ['chat-live', 'long-content'],
];

describe('the browser gates split over several machines', () => {
  it.each([1, 2, 5, 8])('run every gate exactly once over %i shards, the split one everywhere', (n) => {
    const parts = shards(n);
    const names = parts.flat().map(([name]) => name);
    expect([...new Set(names)].sort()).toEqual([...all].sort());
    expect(names.filter((name) => name !== 'measure-popup').length).toBe(all.length - 1);
    expect(parts.map((p) => p.find(([name]) => name === 'measure-popup')?.[1])).toEqual(
      parts.map((_, i) => `test/e2e/measure-popup.mjs --part ${i + 1}/${n}`),
    );
    for (const [writer, reader] of TOGETHER) {
      for (const p of parts) {
        const here = p.map(([name]) => name);
        expect(here.includes(reader!)).toBe(here.includes(writer!));
        if (here.includes(reader!)) expect(here.indexOf(writer!)).toBeLessThan(here.indexOf(reader!));
      }
    }
  });

  it('refuses a shard that does not exist', () => {
    for (const bad of ['0/5', '6/5', '1', 'a/b']) {
      expect(() => execFileSync(process.execPath, ['test/e2e/run-gates.mjs', '--list', '--shard', bad], { cwd: ROOT, stdio: 'pipe' })).toThrow();
    }
  });

  // The workflow takes the shard count from the matrix, and its one verdict keeps the name it had.
  it('are all asked for by CI, and judged under one name', () => {
    const ci = readFileSync(`${ROOT}.github/workflows/ci.yml`, 'utf8');
    const shard = /shard: \[([\d, ]+)\]/.exec(ci)?.[1]?.split(',').map(Number);
    expect(shard).toEqual(shard?.map((_, i) => i + 1));
    expect(ci).toContain('--shard ${{ matrix.shard }}/${{ strategy.job-total }}');
    expect(ci).toMatch(/name: browser gates \(Playwright, headless\)\n\s+needs: gates\n\s+if: \$\{\{ always\(\) \}\}/);
    expect(ci).toContain('test "$RESULT" = success');
  });
});
