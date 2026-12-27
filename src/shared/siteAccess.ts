/**
 * The reader can take the chat site away from the extension: Firefox in the add-on
 * manager, Chrome with "on click" or a list of sites. The content script then stays
 * out of new pages, and without the "tabs" permission the tab's address is hidden too.
 */

/** The pages the content script runs on, among the hosts the manifest may ask for. */
function siteOrigins(): string[] {
  const m = chrome.runtime.getManifest();
  const hosts: string[] = m.host_permissions ?? [];
  return (m.content_scripts?.[0]?.matches ?? []).filter((o) => hosts.includes(o));
}

/**
 * Is the site closed to the extension? On a page of the site, that page's own origin
 * decides. Anywhere else it is closed when no origin is open: the click that opens the
 * popup shows the address of a page of the site, so a hidden one is another page.
 * A browser that cannot say is taken as open, as before.
 */
export async function siteAccessOff(url: string | undefined): Promise<boolean> {
  const sites = siteOrigins();
  const here = sites.filter((o) => url?.startsWith(o.slice(0, -1)));
  const origins = here.length ? here : sites;
  if (!origins.length || !chrome.permissions?.contains) return false;
  const open = await Promise.all(origins.map((o) => chrome.permissions.contains({ origins: [o] }).catch(() => true)));
  return !open.includes(true);
}

export const canRequestAccess = (): boolean => typeof chrome.permissions?.request === 'function';

/**
 * Must be called straight from the click. All the manifest's hosts, not the site alone:
 * Chrome's "on click" closes the engines' too, and DeepL answers nothing without its own.
 * The browser only asks about the missing ones.
 */
export async function requestAccess(): Promise<boolean> {
  try {
    return await chrome.permissions.request({ origins: chrome.runtime.getManifest().host_permissions });
  } catch {
    return false;
  }
}
