import { EXT_NAME } from '~/shared/constants';

/** The only place the address is written: the gate, the release preflight and site/uninstall/deploy.sh read it here. */
const PAGE = 'https://chat-translator-feedback.duckdns.org/';

/**
 * The page the browser opens once the extension is removed: one optional question (site/uninstall).
 * Everything sits after "#", which a browser never sends: opening the page tells the server nothing
 * about the extension, only a click on an answer does.
 */
export function uninstallUrl(uiLang: string, version: string): string {
  const p = new URLSearchParams({ e: EXT_NAME.split(' ')[0]!.toLowerCase(), v: version });
  if (uiLang !== 'auto') p.set('l', uiLang);
  return `${PAGE}#${p}`;
}

let current: string | undefined;

/** Called at every settings change, which may be the interface language. */
export function setUninstallPage(uiLang: string): void {
  if (typeof chrome.runtime.setUninstallURL !== 'function') return;
  const url = uninstallUrl(uiLang, chrome.runtime.getManifest().version);
  if (url === current) return;
  current = url;
  void Promise.resolve(chrome.runtime.setUninstallURL(url)).catch(() => undefined);
}
