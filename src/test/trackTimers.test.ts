import { describe, expect, it, vi } from 'vitest';
import { trackTimers } from './trackTimers';

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

describe('the timers a test file leaves behind', () => {
  it('are cancelled, and the originals put back', async () => {
    const before = [globalThis.setTimeout, globalThis.setInterval];
    const late = vi.fn();
    const stop = trackTimers();
    setTimeout(late, 5);
    setInterval(late, 5);
    stop();
    await wait(30);
    expect(late).not.toHaveBeenCalled();
    expect([globalThis.setTimeout, globalThis.setInterval]).toEqual(before);
  });
});
