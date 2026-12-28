import { render } from 'preact';
import { defaultSettings } from '~/shared/settings';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('~/shared/messages', () => ({
  send: vi.fn(async (m: { type: string }) =>
    m.type === 'settings.get' ? { type: 'settings', payload: { ...defaultSettings(), uiLang: 'fa' } } : { type: 'none' },
  ),
}));
const { App } = await import('./App');

afterEach(() => {
  document.body.textContent = '';
  vi.unstubAllGlobals();
});

describe('the chat line of the style preview', () => {
  // In a right to left interface the name went to the right of its Spanish line, and the line wrapped around it.
  it('is laid out left to right, as the chat it stands for', async () => {
    vi.stubGlobal('chrome', { runtime: { getManifest: () => ({ version: '0.0.0' }) } });
    const root = document.createElement('div');
    document.body.append(root);
    render(<App />, root);
    const preview = () => root.querySelector('[data-kt-preview] .kt-setting');
    await vi.waitFor(async () => {
      root.querySelector<HTMLButtonElement>('#tab-display')!.click();
      expect(preview()?.textContent).toContain('viewer_23');
    });
    expect(preview()!.closest('[dir]')!.getAttribute('dir')).toBe('ltr');
  });
});
