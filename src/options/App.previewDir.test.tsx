import { render } from 'preact';
import { defaultSettings } from '~/shared/settings';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('~/shared/messages', () => ({
  send: vi.fn(async (m: { type: string }) =>
    m.type === 'settings.get' ? { type: 'settings', payload: { ...defaultSettings(), uiLang: 'fa' } } : { type: 'none' },
  ),
}));
const { App } = await import('./App');

let root: HTMLElement;

afterEach(() => {
  // Unmounted while `chrome` is still there: a page left mounted draws itself again after the test.
  render(null, root);
  document.body.textContent = '';
  vi.unstubAllGlobals();
});

describe('the chat line of the style preview', () => {
  // In a right to left interface the name went to the right of its Spanish line, and the line wrapped around it.
  it('is laid out left to right, as the chat it stands for', async () => {
    vi.stubGlobal('chrome', { runtime: { getManifest: () => ({ version: '0.0.0' }) } });
    root = document.createElement('div');
    document.body.append(root);
    render(<App />, root);
    const preview = () => root.querySelector('[data-kt-preview] .kt-setting');
    // The page turns right to left once the Persian catalogue has loaded: before that there is nothing to check.
    await vi.waitFor(() => {
      root.querySelector<HTMLButtonElement>('#tab-display')!.click();
      expect(document.documentElement.dir).toBe('rtl');
      expect(preview()?.textContent).toContain('viewer_23');
    }, 5000);
    expect(preview()!.closest('[dir]')!.getAttribute('dir')).toBe('ltr');
  });
});
