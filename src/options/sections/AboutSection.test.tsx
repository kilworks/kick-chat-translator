import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { defaultSettings } from '~/shared/settings';
import { AboutSection } from './AboutSection';

let host: HTMLDivElement | undefined;

function mount() {
  vi.stubGlobal('chrome', {
    runtime: { getURL: () => 'chrome-extension://abc/', getManifest: () => ({ version: '1.0.0' }) },
    permissions: { getAll: () => Promise.resolve({}) },
  });
  host = document.createElement('div');
  document.body.appendChild(host);
  render(<AboutSection />, host);
  return host;
}

afterEach(() => {
  if (host) render(null, host);
  host?.remove();
  host = undefined;
  vi.unstubAllGlobals();
});

describe('About tab, research card', () => {
  it('says what the research is for and links the related public repositories', () => {
    const el = mount();
    expect(el.textContent).toContain('The research behind it');
    const hrefs = [...el.querySelectorAll<HTMLAnchorElement>('a')].map((a) => a.href);
    for (const r of ['kct-detection-langue', 'kick-chat-translator-request', 'kick-translator-research'])
      expect(hrefs).toContain(`https://github.com/kilworks/${r}`);
    expect(hrefs).toContain('https://github.com/kilworks/kick-chat-translator/blob/master/docs/han-detection.md');
  });
});

describe('About tab, usage statistics in Firefox', () => {
  it.each([
    ['refused', () => Promise.resolve(false)],
    ['not asked at all', () => Promise.reject(new Error('no user gesture'))],
  ])('says off again when Firefox\'s own question is %s', async (_, request) => {
    vi.stubGlobal('chrome', {
      runtime: { getURL: () => 'moz-extension://abc/', getManifest: () => ({ version: '1.0.0' }) },
      permissions: { getAll: () => Promise.resolve({ data_collection: [] }), request },
    });
    const onPatch = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    await act(async () => render(<AboutSection settings={defaultSettings()} onPatch={onPatch} />, host!));
    const box = await vi.waitFor(() => {
      const found = host!.querySelector<HTMLInputElement>('[role="switch"]');
      expect(found).not.toBeNull();
      return found!;
    });
    await act(async () => box.click());
    expect(onPatch).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(box.checked).toBe(false));
  });
});
