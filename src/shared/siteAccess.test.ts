import { afterEach, describe, expect, it, vi } from 'vitest';
import { siteAccessOff } from './siteAccess';

// A site on two hosts, one of them closed. The third match has no host permission to ask for.
const A = 'https://a.example/*';
const B = 'https://b.example/*';

function browser(open: string[], api = true): void {
  vi.stubGlobal('chrome', {
    runtime: {
      getManifest: () => ({ host_permissions: [A, B, 'https://engine.example/*'], content_scripts: [{ matches: [A, B, 'https://old.example/*'] }] }),
    },
    ...(api && { permissions: { contains: async (p: { origins: string[] }) => p.origins.every((o) => open.includes(o)) } }),
  });
}

describe('is the site closed to the extension?', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['the open host of a page', [A], 'https://a.example/x', false],
    ['the closed host of a page', [A], 'https://b.example/x', true],
    ['a hidden address, one host closed: it may be that one', [A], undefined, true],
    ['another page, everything open', [A, B], 'https://other.example/', false],
    ['an engine closed, not the site', [A, B], undefined, false],
    ['a host that only starts like ours', [B], 'https://a.example.evil/x', true],
  ])('%s', async (_name, open, url, off) => {
    browser(open);
    expect(await siteAccessOff(url)).toBe(off);
  });

  it('takes a browser that cannot say, or that fails, as open', async () => {
    browser([], false);
    expect(await siteAccessOff(undefined)).toBe(false);
    browser([]);
    chrome.permissions.contains = (async () => Promise.reject(new Error('no'))) as never;
    expect(await siteAccessOff(undefined)).toBe(false);
  });
});
