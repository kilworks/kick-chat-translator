import { describe, expect, it, vi } from 'vitest';

/** The alarm that keeps the worker warm is armed once, and again after it was let go. */
describe('the keepalive alarm', () => {
  it('is created once while a chat tab is open, and again after the last one closed', async () => {
    vi.resetModules();
    let tabs: unknown[] = [{}];
    let fire: (a: { name: string }) => void = () => undefined;
    const create = vi.fn();
    const clear = vi.fn(() => Promise.resolve(true));
    vi.stubGlobal('chrome', {
      alarms: { create, clear, onAlarm: { addListener: (f: typeof fire) => (fire = f) } },
      tabs: { query: () => Promise.resolve(tabs) },
      storage: {},
      runtime: { getManifest: () => ({ content_scripts: [{ matches: ['https://kick.com/*'] }] }) },
    });
    const { armKeepalive, listenKeepalive } = await import('./keepalive');
    listenKeepalive();
    armKeepalive();
    armKeepalive();
    expect(create).toHaveBeenCalledTimes(1);
    // A tick with a tab open leaves the alarm as it is.
    fire({ name: 'kt.keepalive' });
    await new Promise((ok) => setTimeout(ok, 0));
    armKeepalive();
    expect(create).toHaveBeenCalledTimes(1);
    tabs = [];
    fire({ name: 'kt.keepalive' });
    await new Promise((ok) => setTimeout(ok, 0));
    expect(clear).toHaveBeenCalledWith('kt.keepalive');
    armKeepalive();
    expect(create).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });
});
