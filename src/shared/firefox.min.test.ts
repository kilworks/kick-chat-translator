/**
 * The Firefox version announced must be one that installs the add-on.
 *
 * Firefox below 128 does not ignore `data_collection_permissions`: it rejects the
 * whole manifest ("Unexpected property"), signed store package included, while the
 * store offers the add-on to it. Measured on 121, 122, 126, 127 (refused) and 128
 * (installed).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const manifest = readFileSync(join(process.cwd(), 'manifest.config.ts'), 'utf8');

describe('the announced minimum Firefox', () => {
  it('installs a manifest that declares its data collection', () => {
    expect(manifest).toContain('data_collection_permissions');
    const min = /strict_min_version: '(\d+)\.0'/.exec(manifest)?.[1];
    expect(Number(min)).toBeGreaterThanOrEqual(128);
  });
});
