/** Bundles this tree's storage code so a plain node script can drive it against the fake storage. */
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

export const ROOT = resolve(import.meta.dirname, '../..');

export async function loadModules(names) {
  const dir = mkdtempSync(join(tmpdir(), 'kt-heavy-'));
  // An import path takes forward slashes, on Windows too.
  const src = join(ROOT, 'src').replaceAll('\\', '/');
  const contents = Object.entries(names)
    .filter(([, f]) => existsSync(join(src, f)))
    .map(([n, f]) => `export * as ${n} from '${src}/${f}';`)
    .join('\n');
  const outfile = join(dir, 'now.mjs');
  await build({
    stdin: { contents, resolveDir: ROOT, loader: 'ts' },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    nodePaths: [join(ROOT, 'node_modules')],
    alias: { '~': src },
    define: { __KT_DEV__: 'false', __KT_METRICS__: 'false' },
    logLevel: 'error',
  });
  const mod = await import(pathToFileURL(outfile));
  rmSync(dir, { recursive: true, force: true });
  return mod;
}

export function seeded(seed) {
  let s = seed >>> 0;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  return { rnd, pick: (a) => a[Math.floor(rnd() * a.length)], int: (n) => Math.floor(rnd() * n) };
}
