import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

/** The bench's own tests, apart from the extension's: it brings its page itself, as it does from the command line. */
export default defineConfig({
  resolve: { alias: { '~': resolve(import.meta.dirname, '../../src') } },
  test: { root: import.meta.dirname, environment: 'node', include: ['*.test.ts'], testTimeout: 60_000 },
});
