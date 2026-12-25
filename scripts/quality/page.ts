/**
 * What the extension's code expects around it: a page, a browser, the build's constants. Import this
 * before anything of src/, whose modules read them as they load.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Window } from 'happy-dom';

/** The network, kept aside: from here on `fetch` belongs to the replay, which never reaches it. */
export const realFetch = globalThis.fetch;

const window = new Window({ url: 'https://kick.com/' });
const PAGE = ['document', 'Node', 'Element', 'HTMLElement', 'HTMLImageElement', 'MutationObserver'] as const;
for (const name of PAGE) Object.defineProperty(globalThis, name, { value: window[name], configurable: true, writable: true });

Object.assign(globalThis, {
  window: globalThis,
  self: globalThis,
  addEventListener: () => undefined,
  __KT_METRICS__: false,
  __KT_DEV__: false,
  __KT_BUILD__: 'bench',
  // No i18n.detectLanguage: like Brave, which has no detector of its own.
  chrome: { runtime: { sendMessage: () => undefined }, i18n: { getMessage: () => '', getUILanguage: () => 'en' } },
  fetch: () => Promise.reject(new Error('the bench never reaches the network from the extension code')),
});

/** The language model the service worker loads, read from the repository. */
export const LID_MODEL = new Uint8Array(readFileSync(resolve(import.meta.dirname, '../../public/lid/st3all-lin.bin')));
