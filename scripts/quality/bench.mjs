// Runs cli.ts through Vite, as the extension's code is built: Node alone does not read what that code imports.
import { resolve } from 'node:path';
import { runnerImport } from 'vite';

/** Nothing is drawn here, and Vite's own style step needs a whole build around it. */
const noStyles = {
  name: 'bench-no-styles',
  enforce: 'pre',
  resolveId: (id) => (/\.css(?:\?|$)/.test(id) ? '\0no-style' : undefined),
  load: (id) => (id === '\0no-style' ? 'export default ""' : undefined),
};

await runnerImport(resolve(import.meta.dirname, 'cli.ts'), {
  configFile: false,
  root: resolve(import.meta.dirname, '../..'),
  logLevel: 'error',
  plugins: [noStyles],
  resolve: { alias: { '~': resolve(import.meta.dirname, '../../src') } },
});
