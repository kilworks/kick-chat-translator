/** The last chat tab leaving is the moment to write what was held back, and a failed tab query keeps the worker up. */
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => vi.unstubAllGlobals());

async function boot(query: () => Promise<unknown[]>) {
  const log: string[] = [];
  const listeners: ((a: { name: string }) => void)[] = [];
  vi.stubGlobal('chrome', {
    runtime: { getManifest: () => ({ content_scripts: [{ matches: ['https://example.invalid/*'] }] }) },
    tabs: { query },
    alarms: {
      create: async (name: string, info: { periodInMinutes: number }) => void log.push(`create ${name} ${info.periodInMinutes.toFixed(2)}`),
      clear: async (name: string) => (log.push(`clear ${name}`), true),
      onAlarm: { addListener: (f: (a: { name: string }) => void) => listeners.push(f) },
    },
    storage: { session: { set: async () => void log.push('touch') } },
  });
  vi.resetModules();
  const k = await import('./keepalive');
  const fire = async (name = 'kt.keepalive') => {
    for (const f of listeners) f({ name });
    await new Promise((r) => setTimeout(r, 0));
  };
  return { k, log, listeners, fire };
}

describe('the keepalive', () => {
  it('runs the waiting hooks when the last tab is gone, and only then', async () => {
    let tabs: unknown[] = [{}];
    const w = await boot(async () => tabs);
    let ran = 0;
    w.k.onLastTabGone(() => ran++);
    w.k.listenKeepalive();
    w.k.listenKeepalive();
    expect(w.listeners).toHaveLength(1);
    await w.fire();
    expect([ran, w.log]).toEqual([0, ['touch']]);
    tabs = [];
    await w.fire('other');
    expect(ran).toBe(0);
    await w.fire();
    expect([ran, w.log.at(-1)]).toEqual([1, 'clear kt.keepalive']);
  });

  it('counts a query that fails as a tab still open', async () => {
    const w = await boot(async () => {
      throw new Error('no');
    });
    await w.k.installKeepalive();
    expect(w.log).toEqual(['create kt.keepalive 0.42']);
  });

  it('does not create the alarm again after a tick found a tab', async () => {
    const w = await boot(async () => [{}]);
    w.k.listenKeepalive();
    // A worker started again: the alarm is there, the flag is not.
    await w.fire();
    w.k.armKeepalive();
    expect(w.log).toEqual(['touch']);
  });
});
