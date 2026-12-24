import { expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';
import { incrementFloatingCount, mountFloatingBar, unmountFloatingBar } from './injector';

it('takes the invitation to report away with the bar', () => {
  document.body.innerHTML = '<div id="channel-chatroom"><div data-index="0"></div><div id="hote"></div></div>';
  const h = { onToggle: vi.fn(), onTargetLang: vi.fn(), onOpenOptions: vi.fn(), onEnableLocal: vi.fn(), onHelpAsked: vi.fn() };
  mountFloatingBar(document.querySelector('#hote')!, { ...defaultSettings(), enabled: true, usageStatsAsked: true }, h);
  for (let i = 0; i < 200; i++) incrementFloatingCount();
  expect(document.querySelector('#kt-help-ask')).not.toBeNull();
  unmountFloatingBar();
  expect(document.querySelector('#kt-help-ask')).toBeNull();
});
