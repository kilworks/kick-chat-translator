// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string): string => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

/** These two need their pictures: one to prove the README images, one only when asked with `--shots`. */
const KEEPS = new Set(['test/e2e/store-shots-fixture.mjs', 'test/e2e/measure-popup.mjs']);

describe('the browser gates', () => {
  // Chromium sometimes gives up on a capture, and a gate that only saves it for nobody failed with it.
  it('take no picture that no verdict reads', () => {
    const gates = [...new Set(read('test/e2e/run-gates.mjs').match(/test\/e2e\/[\w-]+\.mjs/g))].filter((p) => p !== 'test/e2e/run-gates.mjs');
    expect(gates.length).toBeGreaterThan(20);
    expect(gates.filter((p) => !KEEPS.has(p) && read(p).includes('.screenshot('))).toEqual([]);
  });
});
