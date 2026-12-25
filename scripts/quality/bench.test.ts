import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import './page';
import { runFiles, writeJson, writeRows, type ChatLine } from './files';
import { judgeItems, type Item, type Key } from './judge';
import { prepare, setOf, type PreparedLine, type PrepareOptions, type SetName } from './prepare';
import { score as scoreAny } from './score';
import { Refused, translate, type TranslatedLine } from './translate';

// Every line here is made up.
let dir: string;
let input: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'bench-'));
  input = join(dir, 'chat.jsonl');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const rowsOf = <T>(path: string): T[] => readFileSync(path, 'utf8').trim().split('\n').filter(Boolean).map((r) => JSON.parse(r) as T);
/** Names of channels of one set. */
const channels = (set: SetName, n: number): string[] => Array.from({ length: 10 * n + 20 }, (_, i) => `c${i}`).filter((c) => setOf(c) === set).slice(0, n);
const [HERE] = channels('tune', 1) as [string];

function chat(lines: Partial<ChatLine>[]): void {
  writeRows(input, lines.map((l, i) => ({ id: `${i}`, cluster: HERE, lang: 'en', text: '', ...l })));
}
const options = (more: Partial<PrepareOptions> = {}): PrepareOptions => ({
  input, out: join(dir, 'run'), variant: 'flatten-stretched', target: 'fr', set: 'tune', langIs: 'channel', maxLines: 100, seed: '1', ...more,
});
const prepared = async (more: Partial<PrepareOptions> = {}) => {
  const summary = await prepare(options(more));
  return { summary, lines: rowsOf<PreparedLine>(runFiles(join(dir, 'run')).prepared) };
};

describe('prepare', () => {
  it("sends a line through the extension's own preparation", async () => {
    chat([
      { text: 'ngl that was soooo clean' },
      { text: 'he is cooked fr, soooo bad' },
      { text: 'WHAT A PLAAAAY MAN' },
      { text: 'look at x.com/abc it is soooo good' },
      { text: 'que buena jugadaaaa', lang: 'es', cluster: channels('tune', 2)[1] },
    ]);
    const { lines } = await prepared();
    // Abbreviations, slang, capitals, a link kept, the language announced: A as shipped, B with the stretch gone.
    expect(lines.map((l) => [l.a, l.b])).toEqual([
      ['not gonna lie that was soooo clean', 'not gonna lie that was so clean', 'en'],
      ['he is doomed for real, soooo bad', 'he is doomed for real, so bad', 'en'],
      ['what a plaaaay man', 'what a play man', 'en'],
      ['look at ⟦2⟧ it is soooo good', 'look at ⟦2⟧ it is so good', 'en'],
      ['que buena jugadaaaa', 'que buena jugada', 'es'],
    ].map(([a, b, sourceLang]) => [{ to: 'service', text: a, sourceLang }, { to: 'service', text: b, sourceLang }]));
  });

  it('keeps only the lines asked differently, and counts all the others', async () => {
    chat([
      { text: 'that was soooo clean' },
      { text: 'that was a clean play' },
      { text: 'hahaha' },
      { text: 'c est deja en francais merci beaucoup' },
      { text: 'anything', cluster: channels('test', 1)[0] },
    ]);
    const { summary, lines } = await prepared();
    expect(lines.map((l) => l.id)).toEqual(['0']);
    expect(summary).toMatchObject({ lines: 4, channels: 1, leftByBoth: 2, sentTheSame: 1, different: 1, kept: 1, otherSet: 1 });
  });

  it('finds no difference between the extension and itself', async () => {
    chat([{ text: 'that was soooo clean' }, { text: 'kore wa kateru', lang: 'en' }, { text: 'hello everyone, x.com/abc' }]);
    expect((await prepared({ variant: 'same' })).summary).toMatchObject({ lines: 3, different: 0 });
  });

  it('sees a source language that changed though the text did not, and what the channel declares', async () => {
    chat([{ text: 'abi naber hermano', lang: 'es' }]);
    const { lines } = await prepared({ variant: 'channel-language' });
    expect(lines[0]).toMatchObject({ a: { sourceLang: 'auto' }, b: { sourceLang: 'es' } });
    // The language of the line is nothing the extension knows.
    expect((await prepared({ variant: 'channel-language', langIs: 'line' })).summary.different).toBe(0);
  });

  it('announces Japanese typed in Latin letters as the service client does', async () => {
    chat([{ text: 'kore wa kateru' }]);
    const { lines } = await prepared({ variant: 'no-source-language' });
    // The client puts it in kana and announces it whatever the question said: nothing changed.
    expect(lines).toEqual([]);
  });

  it('draws the same lines for the same seed when there are too many', async () => {
    chat(Array.from({ length: 60 }, (_, i) => ({ text: `that was soooo clean number ${i}` })));
    const ids = async (seed: string): Promise<string[]> => (await prepared({ maxLines: 10, seed })).lines.map((l) => l.id);
    const first = await ids('1');
    expect(first).toHaveLength(10);
    expect(await ids('1')).toEqual(first);
    expect(await ids('2')).not.toEqual(first);
    expect(first.some((id) => Number(id) >= 10)).toBe(true);
  });

  it('refuses what would give wrong numbers', async () => {
    chat([{ text: 'a line here' }, { text: 'another', id: '0' }]);
    await expect(prepare(options())).rejects.toThrow('two lines have the id 0');
    chat([{ text: 'a line here' }, { text: 'otra linea', lang: 'es' }]);
    await expect(prepare(options())).rejects.toThrow('--lang-is line');
    await expect(prepare(options({ variant: 'nope' }))).rejects.toThrow('no variant');
    writeFileSync(input, '{"id":"1","cluster":"c","lang":"en","text":"secret words"\n');
    await expect(prepare(options())).rejects.toThrow(/line 1: not JSON$/);
  });

  it('refuses to read or write in the repository', async () => {
    chat([{ text: 'a line here' }]);
    const here = resolve(import.meta.dirname, 'nowhere/deeper');
    await expect(prepare(options({ out: here }))).rejects.toThrow('public');
    await expect(prepare(options({ input: resolve(import.meta.dirname, '../../package.json') }))).rejects.toThrow('public');
    expect(existsSync(here)).toBe(false);
  });
});

describe('prepare, again in the same folder', () => {
  it('leaves nothing of the run before, and never touches judgments', async () => {
    chat([{ text: 'that was soooo clean' }]);
    const run = join(dir, 'run');
    const { translated: old, items, key, judgments } = runFiles(run);
    await prepare(options());
    for (const file of [old, items, key]) writeRows(file, [{ id: '0' }]);
    await prepare(options({ variant: 'no-source-language' }));
    expect([old, items, key].filter((f) => existsSync(f))).toEqual([]);
    writeRows(join(judgments, 'one.jsonl'), [{}]);
    await expect(prepare(options())).rejects.toThrow('holds judgments');
    await expect(judgeItems({ run, seed: '1' })).rejects.toThrow('holds judgments');
  });
});

describe('translate', () => {
  let server: Server;
  let endpoint: string;
  let asked: { q: string; sl: string }[];
  let open: number;
  let mostOpen: number;
  /** What the made-up service answers: a status with a body, or a translation. */
  let reply: (q: string, sl: string) => string | { status: number; body: string };

  beforeEach(async () => {
    asked = [];
    open = mostOpen = 0;
    reply = (q) => `[fr] ${q}`;
    server = createServer((req, res) => {
      const p = new URL(req.url!, 'http://x').searchParams;
      const [q, sl] = [p.get('q')!, p.get('sl')!];
      asked.push({ q, sl });
      mostOpen = Math.max(mostOpen, ++open);
      const r = reply(q, sl);
      setTimeout(() => {
        open--;
        if (typeof r === 'string') res.end(JSON.stringify([[[r, q]], null, sl === 'auto' ? 'en' : sl]));
        else res.writeHead(r.status, { location: '/sorry' }).end(r.body);
      }, 5);
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    endpoint = `http://127.0.0.1:${(server.address() as AddressInfo).port}/translate_a/single`;
  });
  afterEach(() => new Promise((done) => server.close(done)));

  const cache = (): string => join(dir, 'answers.jsonl');
  const go = (delay = 0) => translate({ input, run: join(dir, 'run'), cache: cache(), delay, endpoint });
  const shown = () => rowsOf<TranslatedLine>(runFiles(join(dir, 'run')).translated).map((l) => [l.id, l.a, l.b]);

  it('asks one request at a time, and gives what the reader would see', async () => {
    chat([{ text: 'look at x.com/abc it is soooo good' }, { text: 'nothing to compare here' }, { text: 'that was soooo clean' }]);
    await prepare(options());
    expect(await go()).toEqual({ lines: 2, incomplete: 0, requests: 4 });
    expect(mostOpen).toBe(1);
    expect(asked.map((a) => a.q)).not.toContain('nothing to compare here');
    // The link is back in its place.
    expect(shown()).toEqual([
      ['0', '[fr] look at x.com/abc it is soooo good', '[fr] look at x.com/abc it is so good'],
      ['2', '[fr] that was soooo clean', '[fr] that was so clean'],
    ]);
  });

  it('waits between two requests', async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options());
    const from = Date.now();
    await go(150);
    expect(Date.now() - from).toBeGreaterThanOrEqual(145);
  });

  it("asks the extension's second question, so a refusal A repairs by itself is no win for B", async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options());
    reply = (q) => (q.includes('soooo') ? q : `[fr] ${q}`);
    expect(await go()).toEqual({ lines: 1, incomplete: 0, requests: 2 });
    expect(shown()).toEqual([['0', '[fr] that was so clean', '[fr] that was so clean']]);
  });

  it('gives null for a line the reader sees as typed', async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options());
    reply = (q) => q;
    await go();
    expect(shown()).toEqual([['0', null, null]]);
  });

  it.each([
    ['429', { status: 429, body: '' }],
    ['a redirect to the page for humans', { status: 302, body: '' }],
    ['a page in place of an answer', { status: 200, body: '<html>unusual traffic</html>' }],
  ])('stops dead at %s, then goes on from there', async (_name, refusal) => {
    chat([{ text: 'that was soooo clean' }, { text: 'this is sooo bad' }]);
    await prepare(options());
    reply = (q) => (asked.length === 3 ? refusal : `[fr] ${q}`);
    await expect(go()).rejects.toThrow(Refused);
    // Not one more, whichever client the extension would have tried next.
    expect(asked).toHaveLength(3);
    expect(existsSync(runFiles(join(dir, 'run')).translated)).toBe(false);
    expect(await go()).toMatchObject({ lines: 2, requests: 2 });
    expect(await go()).toMatchObject({ lines: 2, requests: 0 });
  });

  it('survives an answer half written by a run that was killed', async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options());
    await go();
    appendFileSync(cache(), '{"key":"half é');
    expect(await go()).toMatchObject({ requests: 0 });
    chat([{ text: 'this is sooo bad' }]);
    await prepare(options());
    await go();
    expect(rowsOf(cache())).toHaveLength(4);
  });

  it('leaves alone a file that is not its own, down to an unfinished last line', async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options());
    for (const content of ['{"id":"1","text":"a"}\n{"id":"2","text":"b"}', '{"id":"2","text":"b"}', '{"id":"1"}\n']) {
      writeFileSync(cache(), content);
      await expect(go()).rejects.toThrow('not a file of answers');
      expect(readFileSync(cache(), 'utf8')).toBe(content);
    }
    expect(asked).toEqual([]);
  });

  it("never takes a rehearsal's answers for another service's", async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options());
    await go();
    const other = endpoint.replace('/single', '/other');
    expect(await translate({ input, run: join(dir, 'run'), cache: cache(), delay: 0, endpoint: other })).toMatchObject({ requests: 2 });
  });

  it('leaves out a line without an answer, and stops when nothing answers', async () => {
    chat([{ text: 'that was soooo clean' }, { text: 'this is sooo bad' }]);
    await prepare(options());
    reply = (q) => (q.includes('clean') ? `[fr] ${q}` : { status: 500, body: '' });
    expect(await go()).toEqual({ lines: 1, incomplete: 1, requests: 4 });
    rmSync(cache());
    // A blank answer is how the service refuses without saying so.
    reply = () => '';
    await expect(go()).rejects.toThrow('3 requests in a row');
  });

  it('refuses a run whose input changed since', async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options());
    chat([{ text: 'that was soooo bad' }]);
    await expect(go()).rejects.toThrow('Run prepare again');
    expect(asked).toEqual([]);
  });
});

/** A run already translated: `per` lines in each of `n` channels, `better` of them improved by B. */
function translated(name: string, set: SetName, n: number, per: number, variant = 'flatten-stretched'): string {
  const run = join(dir, name);
  const lines = channels(set, n).flatMap((cluster, c) =>
    Array.from({ length: per }, (_, i): TranslatedLine => {
      const id = `${c}-${i}`;
      const same = i === per - 1;
      return { id, cluster, lang: c % 2 ? 'es' : 'en', text: `typed ${id} in that chat`, a: `version one of line ${id} for all`, b: same ? `version one of line ${id} for all` : `version two of line ${id} for all` };
    }),
  );
  writeRows(runFiles(run).translated, lines);
  writeJson(runFiles(run).summary, { ...options({ variant, set }), lines: lines.length * 10, different: lines.length, kept: lines.length });
  return run;
}

describe('judge-items', () => {
  it('hides which side is which, and what is a control', async () => {
    const run = translated('run', 'tune', 40, 4);
    expect(await judgeItems({ run, seed: '1' })).toEqual({ pairs: 120, shownTheSame: 40, controls: 12 });
    const items = rowsOf<Item>(runFiles(run).items);
    const key = (JSON.parse(readFileSync(runFiles(run).key, 'utf8')) as Key).items;
    expect(items).toHaveLength(144);
    for (const item of items) expect(Object.keys(item)).toEqual(['item', 'lang', 'target', 'source', 'x', 'y']);
    const kinds = Object.values(key).map((k) => k.kind);
    expect(kinds.filter((k) => k === 'damaged')).toHaveLength(12);
    expect(kinds.filter((k) => k === 'same')).toHaveLength(12);
    // Mixed in, not at the end.
    expect(kinds.slice(0, 72).filter((k) => k !== 'pair').length).toBeGreaterThan(3);
    const first = Object.values(key).filter((k) => k.kind === 'pair').filter((k) => k.a === 'x').length;
    expect(first).toBeGreaterThan(40);
    expect(first).toBeLessThan(80);
    for (const item of items) {
      const k = key[item.item]!;
      if (k.kind === 'pair') expect(item[k.a]).toContain('version one');
      else if (k.kind === 'same') expect(item.x).toBe(item.y);
      else expect(item[k.damaged]).not.toBe(item[k.damaged === 'x' ? 'y' : 'x']);
    }
  });

  it('gives the same items for the same seed', async () => {
    const run = translated('run', 'tune', 5, 4);
    const items = async (seed: string): Promise<string> => {
      await judgeItems({ run, seed });
      return readFileSync(runFiles(run).items, 'utf8');
    };
    const first = await items('1');
    expect(await items('1')).toBe(first);
    expect(await items('2')).not.toBe(first);
  });
});

describe('score', () => {
  const readings = (): string => join(dir, 'readings.json');
  const score = (o: { runs: string[]; seed: string }) => scoreAny({ ...o, readings: readings() });
  type Verdict = (id: string) => { a?: object; b?: object };
  /** A judge who knows the answers, and says of the pairs what it is told. */
  function judge(run: string, name: string, verdict: Verdict, careless = false): void {
    const key = (JSON.parse(readFileSync(runFiles(run).key, 'utf8')) as Key).items;
    const rows = Object.entries(key).map(([item, k]) => {
      if (k.kind === 'same' || careless) return { item, x: {}, y: {} };
      if (k.kind === 'damaged') return { item, x: {}, y: {}, [k.damaged]: { critical: 1 } };
      const { a = {}, b = {} } = verdict(k.id);
      return k.a === 'x' ? { item, x: a, y: b } : { item, x: b, y: a };
    });
    mkdirSync(runFiles(run).judgments, { recursive: true });
    writeRows(join(runFiles(run).judgments, `${name}.jsonl`), rows);
  }
  const lineOf = (id: string): number => Number(id.split('-')[1]);
  /** Of the 4 lines judged in each channel: 3 a mistake less, 1 a small one more. */
  const good: Verdict = (id) => (lineOf(id) < 3 ? { a: { major: 1 } } : { b: { minor: 1 } });

  async function judged(name: string, set: SetName, n: number, verdict: Verdict, variant?: string): Promise<string> {
    const run = translated(name, set, n, 5, variant);
    await judgeItems({ run, seed: '1' });
    judge(run, 'one', verdict);
    judge(run, 'two', verdict);
    return run;
  }

  it('adopts a clear gain on the test set, with the numbers worked by hand', async () => {
    const run = await judged('run', 'test', 40, good);
    const { report } = await score({ runs: [run], seed: '1' });
    expect(report.runs[0]).toMatchObject({ adopt: true, because: [], better: 120, worse: 40, unchanged: 40, agreement: { same: 1, kappa: 1 } });
    // (3 x -5 + 1 + 0) / 5 lines, and one line in ten of the chat asked differently.
    expect(report.runs[0]!.difference.mean).toBeCloseTo(-2.8, 10);
    expect(report.runs[0]!.overTheWholeChat).toBeCloseTo(-0.28, 10);
    expect(report.runs[0]!.byLang).toEqual({ en: { better: 60, worse: 20, unchanged: 20 }, es: { better: 60, worse: 20, unchanged: 20 } });
  });

  it('refuses a gain that spoils more than one line for three made better', async () => {
    const run = await judged('run', 'test', 40, (id) => (lineOf(id) < 2 ? { a: { critical: 1 } } : { b: { minor: 1 } }));
    const [r] = (await score({ runs: [run], seed: '1' })).report.runs;
    expect(r!.difference.high).toBeLessThan(0);
    expect(r).toMatchObject({ adopt: false, because: ['more than one line made worse for three made better'] });
  });

  it('refuses no gain at all', async () => {
    const run = await judged('run', 'test', 40, () => ({}));
    expect((await score({ runs: [run], seed: '1' })).report.runs[0]).toMatchObject({ adopt: false, better: 0, worse: 0, unchanged: 200 });
  });

  it('never adopts on the tuning set', async () => {
    const run = await judged('run', 'tune', 40, good);
    const [r] = (await score({ runs: [run], seed: '1' })).report.runs;
    expect(r).toMatchObject({ adopt: false, because: ['this is the tuning set: only the test set decides'] });
    expect(existsSync(readings())).toBe(false);
  });

  it('reads a test set once, whatever is scored next', async () => {
    const run = await judged('run', 'test', 40, () => ({}));
    const other = await judged('other', 'test', 40, good, 'channel-language');
    const first = await score({ runs: [run], seed: '1' });
    expect(first.readBefore).toBe(false);
    judge(run, 'one', good);
    for (const runs of [[run], [other]]) expect(await score({ runs, seed: '2' })).toEqual({ report: first.report, readBefore: true });
  });

  it('knows the channels of a test set again in another file, and takes new ones', async () => {
    const run = await judged('run', 'test', 40, good);
    const first = await score({ runs: [run], seed: '1' });
    const copy = await judged('copy', 'test', 40, () => ({}));
    const summary = JSON.parse(readFileSync(runFiles(copy).summary, 'utf8')) as object;
    writeJson(runFiles(copy).summary, { ...summary, input: join(dir, 'copy.jsonl') });
    expect(await score({ runs: [copy], seed: '1' })).toEqual({ report: first.report, readBefore: true });
    const fresh = translated('fresh', 'test', 40, 5);
    const lines = rowsOf<TranslatedLine>(runFiles(fresh).translated).map((l) => ({ ...l, cluster: `new ${l.cluster}` }));
    writeRows(runFiles(fresh).translated, lines);
    await judgeItems({ run: fresh, seed: '1' });
    judge(fresh, 'one', () => ({}));
    judge(fresh, 'two', () => ({}));
    expect(await score({ runs: [fresh], seed: '1' })).toMatchObject({ readBefore: false, report: { runs: [{ better: 0 }] } });
  });

  it('refuses translations that changed after they were judged', async () => {
    const run = await judged('run', 'tune', 40, good);
    const file = runFiles(run).translated;
    writeRows(file, rowsOf<TranslatedLine>(file).map((l, i) => (i === 0 ? { ...l, b: 'said otherwise' } : l)));
    await expect(score({ runs: [run], seed: '1' })).rejects.toThrow('changed since judge-items');
  });

  it('says how many lines have no answer, and does not read a test set with more than one in a hundred', async () => {
    for (const set of ['tune', 'test'] as const) {
      const run = await judged(set, set, 40, good);
      const summary = JSON.parse(readFileSync(runFiles(run).summary, 'utf8')) as object;
      writeJson(runFiles(run).summary, { ...summary, kept: 203 });
      if (set === 'tune') expect((await score({ runs: [run], seed: '1' })).report.runs[0]).toMatchObject({ unanswered: 3 });
      else await expect(score({ runs: [run], seed: '1' })).rejects.toThrow('3 of 203 lines have no answer');
    }
    expect(existsSync(readings())).toBe(false);
  });

  it("does not read a judge who fails the controls, nor spend the test set on them", async () => {
    const run = await judged('run', 'test', 40, good);
    judge(run, 'two', good, true);
    await expect(score({ runs: [run], seed: '1' })).rejects.toThrow('two.jsonl failed its controls (damaged caught 0 %');
    expect(existsSync(readings())).toBe(false);
  });

  it('asks for two judges and 30 channels before the test set is read', async () => {
    const few = await judged('few', 'test', 29, good);
    await expect(score({ runs: [few], seed: '1' })).rejects.toThrow('29 channels, 30 needed');
    const alone = await judged('alone', 'test', 40, good);
    rmSync(join(runFiles(alone).judgments, 'two.jsonl'));
    await expect(score({ runs: [alone], seed: '1' })).rejects.toThrow('2 judge file(s) needed, 1 found');
    expect(existsSync(readings())).toBe(false);
  });

  it('refuses judgments that do not fit the items', async () => {
    const run = await judged('run', 'tune', 40, good);
    const file = join(runFiles(run).judgments, 'one.jsonl');
    const rows = rowsOf<object>(file);
    const bad: [object[], string][] = [
      [rows.slice(1), '1 items are not judged'],
      [[...rows, rows[0]!], 'judged twice'],
      [[{ item: 'i99999', x: {}, y: {} }], 'no such item'],
      [[{ ...rows[0], x: { huge: 1 } }, ...rows.slice(1)], 'only minor, major and critical'],
      [[{ item: 'i00001', x: {} }], 'must be objects'],
    ];
    for (const [content, message] of bad) {
      writeRows(file, content);
      await expect(score({ runs: [run], seed: '1' })).rejects.toThrow(message);
    }
  });

  it('corrects for every variant scored together', async () => {
    const runs = [await judged('one', 'tune', 40, good), await judged('two', 'tune', 40, () => ({}), 'channel-language')];
    const { report } = await score({ runs, seed: '1' });
    expect(report.runs[0]!.pHolm).toBeCloseTo(2 * report.runs[0]!.difference.p, 10);
    expect(report.runs[1]!.pHolm).toBe(1);
  });
});
