/** Notes every timer armed from now on. The function returned cancels those still pending and puts the originals back. */
export function trackTimers(): () => void {
  // Taken now: a test that leaves fake timers on would otherwise hand us a clear that cancels nothing real.
  const { setTimeout: timeout, setInterval: interval, clearTimeout: cancel } = globalThis;
  const armed = new Set<ReturnType<typeof timeout>>();
  const noting = <F extends typeof timeout | typeof interval>(arm: F): F =>
    ((...args: Parameters<F>) => {
      const id = (arm as (...a: Parameters<F>) => ReturnType<typeof timeout>)(...args);
      armed.add(id);
      return id;
    }) as unknown as F;
  globalThis.setTimeout = noting(timeout);
  globalThis.setInterval = noting(interval);
  return () => {
    // clearTimeout ends an interval as well.
    for (const id of armed) cancel(id);
    armed.clear();
    globalThis.setTimeout = timeout;
    globalThis.setInterval = interval;
  };
}
