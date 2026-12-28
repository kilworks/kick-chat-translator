/* eslint-disable @typescript-eslint/require-await -- a fake browser and network: async because the real ones are */
/** idb-keyval over a Map, key ranges included. */
import { db } from './net';
const inRange = (k: string, r?: { lower: string; upper: string }) => !r || (k >= r.lower && k <= r.upper);
export const createStore = () => async (_mode: string, fn: (s: unknown) => unknown) => fn({
  count: () => ({ result: db.size }),
  getAllKeys: (r: never, n: number) => ({ result: [...db.keys()].filter((k) => inRange(k, r)).sort().slice(0, n) }),
  getAll: (r: never, n: number) => ({ result: [...db.keys()].filter((k) => inRange(k, r)).sort().slice(0, n).map((k) => db.get(k)) }),
});
export const promisifyRequest = async (r: { result?: unknown }) => r.result;
export const get = async (k: string) => db.get(k);
export const set = async (k: string, v: unknown) => void db.set(k, v);
export const setMany = async (rows: [string, unknown][]) => void rows.forEach(([k, v]) => db.set(k, v));
export const del = async (k: string) => void db.delete(k);
export const delMany = async (ks: string[]) => void ks.forEach((k) => db.delete(k));
export const clear = async () => db.clear();
