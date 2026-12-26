import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve, win32 } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import './page';
import { nearest, outside, runFiles, runsIn, writeJson, allRows, writeRows, type ChatLine } from './files';
import { judgeItems, type Item, type Key } from './judge';
import { askedBy, prepare, setOf, type PreparedLine, type PrepareOptions, type SetName } from './prepare';
import { printed, score as scoreAny } from './score';
import { Refused, translate, type TranslatedLine, type TranslateOptions } from './translate';
import { VARIANTS } from './variants';
import { countWords, printedWords } from './words';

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
  input, out: dir, variants: ['flatten-stretched'], target: 'fr', set: 'tune', langIs: 'channel', maxLines: 100, seed: '1', ...more,
});
const runOf = (variant = 'flatten-stretched'): string => join(dir, variant);
const prepared = async (variant?: string, more: Partial<PrepareOptions> = {}) => {
  const [summary] = await prepare(options({ ...(variant ? { variants: [variant] } : {}), ...more }));
  return { summary: summary!, lines: rowsOf<PreparedLine>(runFiles(runOf(variant)).prepared) };
};

describe('words', () => {
  it('says what became of each word, and shows no line', async () => {
    const test = channels('test', 1)[0];
    chat([
      { text: 'a mi hermano tmb le gusta mucho este juego' },
      { text: 'a mi hermano tmb le gusta mucho tmb este otro' },
      { text: 'gg tmb' },
      { text: 'mi hermano xq no juega hoy con nosotros' },
      { text: 'we are waiting for the tmb with my brother' },
      { text: 'el TMB de barcelona llega tarde otra vez' },
      { text: 'A MI HERMANO TMB LE GUSTA MUCHO ESTE JUEGO' },
      { text: 'o ne dIyo' },
      { text: 'a mi hermano tmb le gusta mucho', cluster: test },
    ]);
    const { lines, words } = await countWords({ input, target: 'fr', set: 'tune', langIs: 'line' });
    expect(lines).toBe(8);
    const none = { notSent: 0, spelledOut: 0, leftAsTyped: 0, unnamed: 0, otherLanguage: 0 };
    expect(words.filter((w) => w.lines > 0)).toEqual([
      { ...none, lang: 'es', word: 'xq', lines: 1, leftAsTyped: 1 },
      { ...none, lang: 'es', word: 'tmb', lines: 5, spelledOut: 3, unnamed: 1, otherLanguage: 1 },
      { ...none, lang: 'tr', word: 'diyo', lines: 1, leftAsTyped: 1 },
    ]);
    const table = printedWords(lines, words);
    expect(table.split('\n')).toHaveLength(5);
    expect(table).not.toContain('hermano');
    // Read in Spanish, nothing of it goes out.
    const es = await countWords({ input, target: 'es', set: 'tune', langIs: 'line' });
    expect(es.words.find((w) => w.word === 'xq')).toMatchObject({ lines: 1, notSent: 1 });
    // The one shouted in capitals counts too, though the extension never got to put it in small letters.
    expect(es.words.find((w) => w.word === 'tmb')).toMatchObject({ lines: 5, otherLanguage: 1 });
  });
});

describe('prepare', () => {
  it.each([
    ['--lang-is line', { lang: 'en' }, { lang: 'es' }],
    ['no language code', { lang: 'Spanish' }, { lang: 'Spanish' }],
    ['the id 1', { id: '1' }, { id: '1' }],
  ])('refuses the same input as the count of words: %s', async (message, first, second) => {
    chat([{ text: 'gg tmb', ...first }, { text: 'gg tmb', ...second }]);
    await expect(prepare(options())).rejects.toThrow(message);
    await expect(countWords({ input, target: 'fr', set: 'tune', langIs: 'channel' })).rejects.toThrow(message);
  });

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

  it('writes a line out as the extension does, with the tables of the package', async () => {
    const { a } = await askedBy(VARIANTS.same!, 'den katalava tipota apo afto', { target: 'fr' });
    expect(a).toEqual({ to: 'service', text: 'δεν κατάλαβα τίποτα από αυτό', sourceLang: 'el' });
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
    expect((await prepared('same')).summary).toMatchObject({ lines: 3, different: 0 });
  });

  it('sees a source language that changed though the text did not, and what the channel declares', async () => {
    chat([{ text: 'abi naber hermano', lang: 'es' }]);
    const { lines } = await prepared('channel-language');
    expect(lines[0]).toMatchObject({ a: { sourceLang: 'auto' }, b: { sourceLang: 'es' } });
    // The language of the line is nothing the extension knows.
    expect((await prepared('channel-language', { langIs: 'line' })).summary.different).toBe(0);
  });

  it('announces Japanese typed in Latin letters as the service client does', async () => {
    chat([{ text: 'kore wa kateru' }]);
    const { lines } = await prepared('no-source-language');
    // The client puts it in kana and announces it whatever the question said: nothing changed.
    expect(lines).toEqual([]);
  });

  it('draws the same lines for the same seed when there are too many', async () => {
    chat(Array.from({ length: 60 }, (_, i) => ({ text: `that was soooo clean number ${i}` })));
    const ids = async (seed: string): Promise<string[]> => (await prepared(undefined, { maxLines: 10, seed })).lines.map((l) => l.id);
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
    await expect(prepare(options({ variants: ['nope'] }))).rejects.toThrow('no variant');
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

  it('refuses a folder of the repository whose name starts with two dots', () => {
    expect(() => outside(resolve(import.meta.dirname, '../../..bench/chat.jsonl'))).toThrow('public');
    // Beside the repository, the same name is nobody's.
    expect(outside(join(dir, '..bench/chat.jsonl'))).toBe(join(dir, '..bench/chat.jsonl'));
  });

  it('refuses any other checkout, be it a clone or a worktree', () => {
    // A clone holds a .git folder, a worktree a .git file.
    mkdirSync(join(dir, 'clone/.git'), { recursive: true });
    mkdirSync(join(dir, 'worktree'));
    writeFileSync(join(dir, 'worktree/.git'), 'gitdir: elsewhere');
    symlinkSync(join(dir, 'clone'), join(dir, 'link'), 'junction');
    for (const path of ['clone', 'clone/a/b.jsonl', 'worktree', 'worktree/deep/er/b.jsonl', 'link/b.jsonl']) {
      expect(() => outside(join(dir, path)), path).toThrow('git');
    }
    expect(outside(join(dir, 'free/b.jsonl'))).toBe(join(dir, 'free/b.jsonl'));
  });

  it('refuses a link that leads nowhere, which writing would follow', () => {
    symlinkSync(resolve(import.meta.dirname, 'not-there'), join(dir, 'link'), 'junction');
    expect(() => outside(join(dir, 'link/b.jsonl'))).toThrow('leads nowhere');
  });

  it('refuses to write through a link on one of its own files', async () => {
    chat([{ text: 'that was soooo clean' }]);
    mkdirSync(join(dir, 'clone/.git'), { recursive: true });
    mkdirSync(runOf());
    // To a folder: Windows lets anyone make a junction, and only an administrator a link to a file.
    symlinkSync(join(dir, 'clone'), runFiles(runOf()).prepared, 'junction');
    await expect(prepare(options())).rejects.toThrow('git');
    expect(readdirSync(join(dir, 'clone'))).toEqual(['.git']);
  });

  it('refuses a channel language that is no code, which would be announced as it is', async () => {
    chat([{ text: 'que buena jugada', lang: 'Spanish' }]);
    await expect(prepare(options())).rejects.toThrow('is no language code');
    expect((await prepared(undefined, { langIs: 'line' })).summary.lines).toBe(1);
    chat([{ text: 'que buena jugada', lang: '' }]);
    expect((await prepared()).summary.lines).toBe(1);
  });

  it('says so when the drive does not exist, instead of looking for ever', () => {
    let looks = 0;
    const absent = (): boolean => {
      if (++looks > 100) throw new Error('still looking');
      return false;
    };
    expect(() => nearest('Z:\\bench\\chat.jsonl', absent, win32.dirname)).toThrow('Z:\\ does not exist');
  });

  it('cuts the file at line ends only, not at the other separators a chat line may hold', async () => {
    const texts = ['that was soooo clean\u2028really', 'this is sooo bad\u2029yes', 'it is soooo good\u0085ok'];
    writeFileSync(input, texts.map((text, i) => JSON.stringify({ id: `${i}`, cluster: HERE, lang: 'en', text })).join('\r\n'));
    const { summary, lines } = await prepared();
    expect(summary).toMatchObject({ lines: 3, different: 3 });
    expect(lines.map((l) => l.text)).toEqual(texts);
    // Read back by the next steps, which write these characters as they are.
    expect(await allRows(runFiles(runOf()).prepared)).toEqual(lines);
  });

  it('leaves Japanese in Latin letters to the client, whatever a variant says of the language', async () => {
    const around = { target: 'fr', channelLang: 'es' };
    const { a, b } = await askedBy(VARIANTS['channel-language']!, 'kore wa kateru', around);
    expect(a).toMatchObject({ to: 'service', sourceLang: 'ja' });
    expect(b).toEqual(a);
    // The other way round: a language taken away must not start that conversion either.
    const question = { text: 'kore wa kateru', sourceLang: 'es' };
    expect(VARIANTS['no-source-language']!.ask!(question, { typed: question.text, ...around })).toEqual(question);
  });
});

describe('prepare, again in the same folder', () => {
  it('leaves nothing of the run before, and never touches judgments', async () => {
    chat([{ text: 'that was soooo clean' }]);
    const run = runOf();
    const { translated: old, items, key, judgments } = runFiles(run);
    await prepare(options());
    for (const file of [old, items, key]) writeRows(file, [{ id: '0' }]);
    await prepare(options());
    expect([old, items, key].filter((f) => existsSync(f))).toEqual([]);
    writeRows(join(judgments, 'one.jsonl'), [{}]);
    await expect(prepare(options())).rejects.toThrow('holds judgments');
    await expect(judgeItems({ run, seed: '1' })).rejects.toThrow('holds judgments');
  });
});

describe('translate', () => {
  let server: Server;
  let endpoint: string;
  /** Each request: its address, the language announced, and its lines. */
  let asked: { path: string; sl: string; lines: string[] }[];
  let open: number;
  let mostOpen: number;
  /** What the made-up service says of a line, or of the whole request when it is a refusal. */
  let reply: (line: string) => string | { status: number; body: string };

  beforeEach(async () => {
    asked = [];
    open = mostOpen = 0;
    reply = (line) => `[fr] ${line}`;
    server = createServer((req, res) => {
      let form = '';
      req.on('data', (part: Buffer) => (form += part.toString()));
      req.on('end', () => {
        const { pathname, searchParams } = new URL(req.url!, 'http://x');
        const alone = pathname.endsWith('/single');
        const lines = alone ? [searchParams.get('q')!] : new URLSearchParams(form).getAll('q');
        const sl = searchParams.get('sl')!;
        asked.push({ path: pathname, sl, lines });
        mostOpen = Math.max(mostOpen, ++open);
        const said = lines.map((l) => reply(l));
        // As Google does: an answer to read as data, never as a page.
        res.setHeader('content-type', 'application/json; charset=utf-8');
        setTimeout(() => {
          open--;
          const refusal = said.find((r) => typeof r !== 'string');
          if (refusal) res.writeHead(refusal.status, { location: '/sorry' }).end(refusal.body);
          else if (alone) res.end(JSON.stringify([[[said[0], lines[0]]], null, sl === 'auto' ? 'en' : sl]));
          else res.end(JSON.stringify(sl === 'auto' ? said.map((r) => [r, 'en']) : said));
        }, 5);
      });
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    endpoint = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterEach(() => new Promise((done) => server.close(done)));

  const cache = (): string => join(dir, 'answers.jsonl');
  const go = async (more: Partial<TranslateOptions> = {}) => {
    const { runs, requests } = await translate({ runs: [runOf()], cache: cache(), delay: 0, batch: 1, endpoint, ...more });
    return { lines: runs[0]!.lines, incomplete: runs[0]!.incomplete, requests };
  };
  const shown = (variant?: string) => rowsOf<TranslatedLine>(runFiles(runOf(variant)).translated).map((l) => [l.id, l.a, l.b]);

  it('asks one request at a time, and gives what the reader would see', async () => {
    chat([{ text: 'look at x.com/abc it is soooo good' }, { text: 'nothing to compare here' }, { text: 'that was soooo clean' }]);
    await prepare(options());
    expect(await go()).toEqual({ lines: 2, incomplete: 0, requests: 4 });
    expect(mostOpen).toBe(1);
    expect(asked.flatMap((a) => a.lines)).not.toContain('nothing to compare here');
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
    await go({ delay: 150 });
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
    expect(existsSync(runFiles(runOf()).translated)).toBe(false);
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
    expect(await go({ endpoint: endpoint.replace('127.0.0.1', 'localhost') })).toMatchObject({ requests: 2 });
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

  it('refuses a run the code no longer sends the same way', async () => {
    chat([{ text: 'that was soooo clean' }]);
    const { lines } = await prepared();
    writeRows(runFiles(runOf()).prepared, lines.map((l) => ({ ...l, b: { ...l.b, text: 'that was clean' } })));
    await expect(go()).rejects.toThrow('Run prepare again');
    expect(asked).toEqual([]);
  });

  it("groups lines through the extension's own request, one source language at a time", async () => {
    const other = channels('tune', 2)[1];
    chat([
      ...Array.from({ length: 12 }, (_, i) => ({ text: `that was soooo clean number ${i}` })),
      { text: 'que buena jugadaaaa', lang: 'es', cluster: other },
      { text: 'ese tipo juega muuuuy bien', lang: 'es', cluster: other },
    ]);
    await prepare(options());
    // 24 English questions and 4 Spanish ones.
    expect(await go({ batch: 20 })).toEqual({ lines: 14, incomplete: 0, requests: 3 });
    expect(mostOpen).toBe(1);
    expect(asked.map((a) => [a.path, a.sl, a.lines.length])).toEqual([['/translate_a/t', 'en', 20], ['/translate_a/t', 'en', 4], ['/translate_a/t', 'es', 4]]);
    // Each answer under its own line, the same as asked alone.
    const together = shown();
    expect(together[3]).toEqual(['3', '[fr] that was soooo clean number 3', '[fr] that was so clean number 3']);
    rmSync(cache());
    await go({ batch: 1 });
    expect(shown()).toEqual(together);
  });

  it('stops at a refused group without asking its lines one by one', async () => {
    chat(Array.from({ length: 12 }, (_, i) => ({ text: `that was soooo clean number ${i}` })));
    await prepare(options());
    reply = () => ({ status: 429, body: '' });
    await expect(go({ batch: 20 })).rejects.toThrow('HTTP 429');
    expect(asked).toHaveLength(1);
  });

  it('finds the one line that sinks a group, and asks a blank one again alone', async () => {
    chat(Array.from({ length: 10 }, (_, i) => ({ text: `that was soooo clean number ${i}` })));
    await prepare(options());
    reply = (q) => (q === 'that was so clean number 7' ? { status: 500, body: '' } : `[fr] ${q}`);
    expect(await go({ batch: 20 })).toMatchObject({ lines: 9, incomplete: 1 });
    rmSync(cache());
    let blank = 0;
    reply = (q) => (q === 'that was so clean number 7' && blank++ === 0 ? '' : `[fr] ${q}`);
    expect(await go({ batch: 20 })).toEqual({ lines: 10, incomplete: 0, requests: 2 });
  });

  it('gets past lines that never have an answer, on the first run and on the next', async () => {
    chat(Array.from({ length: 30 }, (_, i) => ({ text: `that was soooo clean number ${i}` })));
    await prepare(options());
    reply = (q) => (/so clean number [3-7]$/.test(q) ? '' : `[fr] ${q}`);
    expect(await go({ batch: 20 })).toMatchObject({ lines: 25, incomplete: 5 });
    asked = [];
    expect(await go({ batch: 20 })).toMatchObject({ lines: 25, incomplete: 5 });
    // Together, in halves, alone, and a line known to answer now and then: never the same one for ever.
    expect(asked.length).toBeLessThan(16);
    // The service gone silent for good is still told apart.
    reply = () => '';
    await expect(go({ batch: 20 })).rejects.toThrow('3 requests in a row');
  });

  it.each([1, 20])('gets past lines that sink the very first requests, %i in each', async (batch) => {
    chat(Array.from({ length: 10 }, (_, i) => ({ text: `that was soooo clean number ${i}` })));
    await prepare(options());
    // The first lines asked for, and one in each half of a group.
    reply = (q) => (/o clean number [016]$/.test(q) ? { status: 500, body: '' } : `[fr] ${q}`);
    expect(await go({ batch })).toMatchObject({ lines: 7, incomplete: 3 });
  });

  it('never changes translations already judged', async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options());
    writeRows(join(runFiles(runOf()).judgments, 'one.jsonl'), [{}]);
    await expect(go()).rejects.toThrow('holds judgments');
    expect(asked).toEqual([]);
  });

  it('runs several variants at once, and asks a line they share only once', async () => {
    chat([{ text: 'that was soooo clean' }, { text: 'abi naber hermano' }]);
    const variants = ['flatten-stretched', 'no-source-language', 'same'];
    const summaries = await prepare(options({ variants }));
    expect(summaries.map((s) => [s.variant, s.different])).toEqual([['flatten-stretched', 1], ['no-source-language', 1], ['same', 0]]);
    const report = await translate({ runs: variants.map(runOf), cache: cache(), delay: 0, batch: 20, endpoint });
    expect(report.runs.map((r) => r.lines)).toEqual([1, 1, 0]);
    // As typed and flattened in one request, then without a language: what both compare with is asked once.
    expect(asked.map((a) => [a.sl, a.lines.length])).toEqual([['en', 2], ['auto', 1]]);
    expect(shown('no-source-language')).toEqual([['0', '[fr] that was soooo clean', '[fr] that was soooo clean']]);
  });
});

describe('several variants', () => {
  it('give each what it would get alone, on a stream the extension learns from', async () => {
    // Past 30 Japanese lines, a line of Chinese characters alone is announced as Japanese.
    chat([...Array.from({ length: 35 }, () => ({ text: 'これはとてもすごいですね', lang: 'ja' })), { text: '最高', lang: 'ja' }, { text: 'soooo good, 最高', lang: 'ja' }]);
    const variants = ['no-source-language', 'channel-language', 'flatten-stretched'];
    await prepare(options({ variants }));
    const read = (v: string) => rowsOf<PreparedLine>(runFiles(runOf(v)).prepared);
    const together = variants.map(read);
    expect(together[0]!.find((l) => l.id === '35')).toMatchObject({ a: { text: '最高', sourceLang: 'ja' }, b: { text: '最高', sourceLang: 'auto' } });
    for (const [i, v] of variants.entries()) {
      await prepare(options({ variants: [v] }));
      expect(read(v)).toEqual(together[i]);
    }
  });

  it('keep the same lines when there are too many', async () => {
    chat(Array.from({ length: 60 }, (_, i) => ({ text: `that was soooo clean number ${i}` })));
    const variants = ['flatten-stretched', 'no-source-language'];
    await prepare(options({ variants, maxLines: 10 }));
    const [one, two] = variants.map((v) => rowsOf<PreparedLine>(runFiles(runOf(v)).prepared).map((l) => l.id));
    expect(one).toHaveLength(10);
    expect(one).toEqual(two);
  });

  it('can each be tried on one line', async () => {
    const around = { target: 'fr', channelLang: 'en' };
    expect(await askedBy(VARIANTS['flatten-stretched']!, 'that was soooo clean', around)).toEqual({
      a: { to: 'service', text: 'that was soooo clean', sourceLang: 'en' },
      b: { to: 'service', text: 'that was so clean', sourceLang: 'en' },
    });
    const { a, b } = await askedBy(VARIANTS['flatten-stretched']!, 'that was a clean play', around);
    expect(b).toEqual(a);
  });

  it('are found from the folder that holds them all', async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options({ variants: ['flatten-stretched', 'same'] }));
    expect(runsIn([dir])).toEqual([runOf('flatten-stretched'), runOf('same')]);
    expect(runsIn([runOf('same'), dir])).toEqual([runOf('same'), runOf('flatten-stretched')]);
    expect(() => runsIn([join(dir, 'nothing')])).toThrow('holds no run');
  });

  it('left from an earlier preparation of the folder are not taken with the new ones', async () => {
    chat([{ text: 'that was soooo clean' }]);
    await prepare(options({ variants: ['flatten-stretched', 'same', 'channel-language'] }));
    await prepare(options({ variants: ['same'] }));
    expect(runsIn([dir])).toEqual([runOf('same')]);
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
  writeRows(runFiles(run).prepared, lines);
  writeJson(runFiles(run).summary, { ...options({ set }), variant, lines: lines.length * 10, different: lines.length, kept: lines.length });
  return run;
}

describe('judge-items', () => {
  it('hides which side is which, and what is a control', async () => {
    const run = translated('run', 'tune', 40, 4);
    expect(await judgeItems({ run, seed: '1' })).toEqual({ pairs: 120, shownTheSame: 40, controls: 12, tooFew: false });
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

  it('finds its controls on either side when today leaves every line as typed', async () => {
    const run = translated('run', 'tune', 40, 2);
    writeRows(runFiles(run).translated, rowsOf<TranslatedLine>(runFiles(run).translated).map((l) => ({ ...l, a: null })));
    expect(await judgeItems({ run, seed: '1' })).toEqual({ pairs: 80, shownTheSame: 0, controls: 10, tooFew: false });
    const key = (JSON.parse(readFileSync(runFiles(run).key, 'utf8')) as Key).items;
    for (const item of rowsOf<Item>(runFiles(run).items)) {
      const k = key[item.item]!;
      if (k.kind === 'pair') expect(item[k.a]).toBeNull();
      else expect([item.x, item.y]).not.toContain(null);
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
    // One line in ten is 100 of 1,000, at 2.8 points each.
    const { asked, saved, low, high } = report.runs[0]!.perThousand!;
    expect([asked, saved]).toEqual([expect.closeTo(100, 10), expect.closeTo(280, 8)]);
    expect(low).toBeLessThanOrEqual(saved);
    expect(high).toBeGreaterThanOrEqual(saved);
    expect(low).toBeCloseTo(-100 * report.runs[0]!.difference.high, 8);
    expect(report.runs[0]!.byLang).toEqual({ en: { better: 60, worse: 20, unchanged: 20 }, es: { better: 60, worse: 20, unchanged: 20 } });
  });

  it('ranks variants by what a whole chat gains, not by the lines they change', async () => {
    const [r] = (await score({ runs: [await judged('run', 'tune', 40, good)], seed: '1' })).report.runs;
    const of = (variant: string, saved: number) => ({ ...r!, variant, perThousand: { asked: 1, saved, low: saved - 1, high: saved + 1 } });
    const small = { ...r!, variant: 'too-small', perThousand: undefined };
    const text = printed({ readOn: '2026-12-25', runs: [small, of('rare', 0.5), of('spoils', -2), of('wide', 30)] });
    expect(text.split('\n').slice(-5)).toEqual([
      'Points saved per 1,000 lines read, most first',
      expect.stringMatching(/^ {2}wide \(\w+\) +30\.00 points saved, 95 % between 29\.00 and 31\.00$/),
      expect.stringMatching(/^ {2}rare /),
      expect.stringMatching(/^ {2}spoils \(\w+\) +-2\.00 /),
      expect.stringMatching(/^ {2}too-small \(\w+\) +no figure$/),
    ]);
    // One variant alone has nothing to be ranked with.
    expect(printed({ readOn: '2026-12-25', runs: [of('wide', 30)] })).not.toContain('most first');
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
    writeRows(runFiles(fresh).prepared, lines);
    await judgeItems({ run: fresh, seed: '1' });
    judge(fresh, 'one', () => ({}));
    judge(fresh, 'two', () => ({}));
    expect(await score({ runs: [fresh], seed: '1' })).toMatchObject({ readBefore: false, report: { runs: [{ better: 0 }] } });
  });

  it('counts as read the channels of a variant nobody could judge or answer', async () => {
    const run = await judged('run', 'test', 40, good);
    const extra = channels('test', 42).slice(40);
    const tiny = translated('tiny', 'test', 1, 1, 'channel-language');
    const mute = translated('mute', 'test', 1, 1, 'no-source-language');
    for (const [i, dirOf] of [tiny, mute].entries()) {
      const line = { ...rowsOf<TranslatedLine>(runFiles(dirOf).prepared)[0]!, cluster: extra[i]!, b: 'said otherwise' };
      writeRows(runFiles(dirOf).prepared, [line]);
      writeRows(runFiles(dirOf).translated, dirOf === tiny ? [line] : []);
      await judgeItems({ run: dirOf, seed: '1' });
    }
    const first = await score({ runs: [run, tiny, mute], seed: '1' });
    for (const cluster of extra) {
      const later = await judged(`later ${cluster}`, 'test', 40, good);
      for (const file of [runFiles(later).prepared, runFiles(later).translated]) {
        writeRows(file, rowsOf<TranslatedLine>(file).map((l) => ({ ...l, cluster: l.cluster === channels('test', 1)[0] ? cluster : `new ${l.cluster}` })));
      }
      expect(await score({ runs: [later], seed: '1' })).toEqual({ report: first.report, readBefore: true });
    }
  });

  it('refuses translations that changed after they were judged', async () => {
    const run = await judged('run', 'tune', 40, good);
    const file = runFiles(run).translated;
    writeRows(file, rowsOf<TranslatedLine>(file).map((l, i) => (i === 0 ? { ...l, b: 'said otherwise' } : l)));
    await expect(score({ runs: [run], seed: '1' })).rejects.toThrow('changed since judge-items');
  });

  it('adopts nothing when more than one line in a hundred has no answer', async () => {
    const run = await judged('run', 'test', 40, good);
    const summary = JSON.parse(readFileSync(runFiles(run).summary, 'utf8')) as object;
    writeJson(runFiles(run).summary, { ...summary, kept: 203 });
    expect((await score({ runs: [run], seed: '1' })).report.runs[0]).toMatchObject({ unanswered: 3, adopt: false, because: ['3 of 203 lines have no answer'] });
  });

  it('keeps a variant too small to judge in the count, and still judges the others', async () => {
    const run = await judged('run', 'test', 40, good);
    const narrow = await judged('narrow', 'test', 12, good, 'channel-language');
    const tiny = translated('tiny', 'test', 1, 2, 'no-source-language');
    writeRows(runFiles(tiny).translated, rowsOf<TranslatedLine>(runFiles(tiny).translated).slice(0, 1));
    expect(await judgeItems({ run: tiny, seed: '1' })).toMatchObject({ pairs: 1, tooFew: true });
    const { report } = await score({ runs: [run, narrow, tiny], seed: '1' });
    expect(report.runs.map((r) => r.adopt)).toEqual([true, false, false]);
    expect(report.runs[0]!.pHolm).toBeCloseTo(3 * report.runs[0]!.difference.p, 10);
    expect(report.runs[1]!.because).toEqual(['12 channels, 30 needed']);
    expect(report.runs[2]!.because).toContain('too few lines to judge');
  });

  it("does not read a judge who fails the controls, nor spend the test set on them", async () => {
    const run = await judged('run', 'test', 40, good);
    judge(run, 'two', good, true);
    await expect(score({ runs: [run], seed: '1' })).rejects.toThrow('two.jsonl failed its controls (damaged caught 0 %');
    expect(existsSync(readings())).toBe(false);
  });

  it('asks for two judges and 30 channels before the test set is read', async () => {
    const few = await judged('few', 'test', 29, good);
    await expect(score({ runs: [few], seed: '1' })).rejects.toThrow('29 channels at most, 30 needed');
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
