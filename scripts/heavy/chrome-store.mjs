/**
 * A chrome.storage that behaves like the browser's where it matters here: values are
 * copied as JSON, sync has its 8192-byte item and 102400-byte total limits, and
 * onChanged fires only for a value that really changed.
 */
const SYNC_ITEM = 8192;
const SYNC_TOTAL = 102_400;
const size = (k, v) => Buffer.byteLength(k) + Buffer.byteLength(JSON.stringify(v));

export function fakeChrome() {
  const listeners = [];
  const data = { sync: new Map(), local: new Map() };
  const fail = { sync: false, local: false };
  const fire = (area, changes) => {
    if (Object.keys(changes).length) for (const l of [...listeners]) l(changes, area);
  };
  const area = (name) => ({
    async get(keys) {
      const m = data[name];
      const list = keys == null ? [...m.keys()] : typeof keys === 'string' ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys);
      return Object.fromEntries(list.filter((k) => m.has(k)).map((k) => [k, JSON.parse(m.get(k))]));
    },
    async set(obj) {
      if (fail[name]) throw new Error('QUOTA_BYTES quota exceeded (forced)');
      const m = data[name];
      const entries = Object.entries(obj).filter(([, v]) => v !== undefined);
      if (name === 'sync') {
        for (const [k, v] of entries) if (size(k, v) > SYNC_ITEM) throw new Error('QUOTA_BYTES_PER_ITEM quota exceeded');
        const next = new Map(m);
        for (const [k, v] of entries) next.set(k, JSON.stringify(v));
        let total = 0;
        for (const [k, v] of next) total += Buffer.byteLength(k) + Buffer.byteLength(v);
        if (total > SYNC_TOTAL) throw new Error('QUOTA_BYTES quota exceeded');
      }
      const changes = {};
      for (const [k, v] of entries) {
        const s = JSON.stringify(v);
        if (m.get(k) === s) continue;
        changes[k] = { oldValue: m.has(k) ? JSON.parse(m.get(k)) : undefined, newValue: JSON.parse(s) };
        m.set(k, s);
      }
      fire(name, changes);
    },
    async remove(keys) {
      const changes = {};
      for (const k of [keys].flat()) {
        if (data[name].has(k)) changes[k] = { oldValue: JSON.parse(data[name].get(k)) };
        data[name].delete(k);
      }
      fire(name, changes);
    },
    async clear() {
      data[name].clear();
    },
  });
  return {
    data,
    fail,
    storage: {
      sync: area('sync'),
      local: area('local'),
      onChanged: {
        addListener: (l) => listeners.push(l),
        removeListener: (l) => listeners.splice(listeners.indexOf(l), 1),
      },
    },
  };
}
