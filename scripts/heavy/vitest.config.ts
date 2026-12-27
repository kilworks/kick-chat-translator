import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

/** The long tests, apart from the suite CI runs: npx vitest run --config scripts/heavy/vitest.config.ts */
const ROOT = resolve(import.meta.dirname, '../..');
export default defineConfig({
  resolve: { alias: { '~': resolve(ROOT, 'src') } },
  define: { __KT_METRICS__: 'false', __KT_DEV__: 'false', __KT_BUILD__: '""' },
  test: {
    root: ROOT,
    environment: 'happy-dom',
    setupFiles: ['src/test/lidSetup.ts'],
    include: ['scripts/heavy/**/*.heavy.ts'],
    testTimeout: 3_600_000,
  },
});
