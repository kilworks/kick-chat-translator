/**
 * Random messages through everything that happens to the writer's words, the engine faked:
 *   npx vitest run --config scripts/heavy/vitest.config.ts heavy/compose/fuzz
 * KT_N messages (100000), KT_SEED (20261228). Properties: no exception, the engine never sees a
 * link, a name or an emote, every one of them comes back, no word lost or said twice, bounded time.
 */
import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import {
  decideComposeAction, maskProtected, motsPourMoteur, remettreEmotes, sansEmotes, splitCommand, unmaskProtected, rienAEchanger,
} from '~/content/composeLogic';

const N = Number(process.env.KT_N ?? 100_000);
const SEED = Number(process.env.KT_SEED ?? 20261228);

const WORDS = ['bonjour', 'tout', 'le', 'monde', 'ça', 'va', 'hello', 'hola', 'qué', 'tal', 'привет', 'как', 'дела', 'こんにちは', 'みなさん', '大家好', '안녕', '여러분', 'مرحبا', 'بكم', 'שלום', 'สวัสดี', 'नमस्ते', 'gg', 'lol', 'jajaja', 'noOOOO', 'WAIT', 'NO', 'e.g.', 'ok.so', '24/7', '1v1', 'amig@s', 'don’t', "l'été", '10,000', 'x', 'I', 'www', 'look.at'];
const LINKS = ['https://example.com/a?b=c&d=%20', 'http://ex.org/é/path_(x)', 'www.example.com/Page', 'example.gg/AbcXYZ', 'discord.gg/abcXYZ', 'x.com/someone', 'https://日本語.jp/道', 'jean.dupont@example.com', 'clips.example.tv/x-Y_z', 'youtube.com/watch?v=pepeLaugh', 'https://example.com/PogChamp'];
const NAMES = ['@bob', '@Some_User', '@x1', '@PepeLaugh', '@UPPER_99', '@a.b'];
const EMOTES = ['[emote:37226:KEKW]', '[emote:1:Sadge]', '[emote:99:emojiLol]', 'PepeHands', 'monkaS', 'catJam', 'peepoHappy', 'KomodoHype'];
const PUNCT = ['.', ',', '!', '?', '…', ':', '(', ')', '"', "'", '¿', '。', '，', '！', '- ', ':D', '<3', '^^', '&amp;', '😂', '🇫🇷', '👨‍👩‍👧', '️', '‮', '‏', '​', '⟦', '⟧', '⟦0⟧', '⟦7⟧', '', '', '$&', '$1', '\\'];
const COMMANDS = ['', '', '', '', '/me ', '!tts ', '/ban ', '!points ', '!sr ', '/ME ', '!'];

const atom = fc.oneof(
  { weight: 10, arbitrary: fc.constantFrom(...WORDS) },
  { weight: 2, arbitrary: fc.constantFrom(...LINKS) },
  { weight: 2, arbitrary: fc.constantFrom(...NAMES) },
  { weight: 3, arbitrary: fc.constantFrom(...EMOTES) },
  { weight: 3, arbitrary: fc.constantFrom(...PUNCT) },
  { weight: 1, arbitrary: fc.string({ maxLength: 6, unit: 'grapheme' }) },
);
const joint = fc.constantFrom(' ', ' ', ' ', ' ', '', '\n', '  ', ' ');
const message = fc
  .tuple(fc.constantFrom(...COMMANDS), fc.array(fc.tuple(atom, joint), { maxLength: 14 }))
  .map(([c, bits]) => c + bits.map(([a, j]) => a + j).join(''));

/** What an engine does to a line with places in it: keeps, moves, pads, glues, breaks or loses them. */
type Engine = 'same' | 'reverse' | 'padded' | 'glued' | 'broken' | 'lost' | 'empty';
const engines: Engine[] = ['same', 'reverse', 'padded', 'glued', 'broken', 'lost', 'empty'];
function translate(masked: string, how: Engine): string {
  switch (how) {
    case 'same': return masked;
    case 'reverse': return masked.split(' ').reverse().join(' ');
    case 'padded': return masked.replace(/⟦(\d+)⟧/g, '⟦ $1 ⟧');
    case 'glued': return masked.replace(/ ?(⟦\d+⟧) ?/g, '$1');
    case 'broken': return masked.replace(/⟦(\d+)⟧/g, '⟦ $1');
    case 'lost': return masked.replace(/⟦\d+⟧/g, '');
    case 'empty': return '';
  }
}

/** Whether `word` stands in `text` with a space, or an end, on each side. */
const standsAlone = (word: string, text: string): boolean =>
  new RegExp(`(?<![^\\s])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![^\\s])`, 'u').test(text);

const count = (hay: string, needle: string): number => hay.split(needle).length - 1;
const EMOTE_MARKUP = /\[emote:\d+:[^\]\s]+\]/g;
const bag = (s: string): string =>
  [...s.toLowerCase().replace(/\[emote:\d+:[^\]\s]+\]/g, ' ').matchAll(/[\p{L}\p{N}]/gu)].map((m) => m[0]).sort().join('');

/** The whole round, as compose.ts runs it. */
function round(text: string, how: Engine): { asked: string; out: string; command: string; body: string } | undefined {
  const trimmed = text.trim();
  const split = splitCommand(trimmed);
  const action = decideComposeAction(trimmed, undefined, undefined, 'de');
  if (action !== 'translate') return undefined;
  const { command, body } = split!;
  const sentence = motsPourMoteur(body);
  const { masked, tokens } = maskProtected(sentence);
  const out = remettreEmotes(unmaskProtected(translate(masked, how), tokens, sentence), body);
  return { asked: masked, out: command + out, command, body };
}

describe(`${N} random messages, seed ${SEED}`, () => {
  const failures = new Map<string, { text: string; how: Engine; detail: string }>();
  let asked = 0;
  let slowest = 0;
  let slowestText = '';
  let thrown = 0;

  const check = (text: string, how: Engine): void => {
    const fail = (name: string, detail: string): void => {
      const known = failures.get(name);
      if (!known || text.length < known.text.length) failures.set(name, { text, how, detail });
    };
    const t0 = performance.now();
    let r: ReturnType<typeof round>;
    try {
      r = round(text, how);
      sansEmotes(text);
      rienAEchanger(text, text);
    } catch (e) {
      thrown++;
      fail('exception', String(e));
      return;
    }
    const took = performance.now() - t0;
    // The first round compiles the link rules: timed apart.
    if (asked > 50 && took > slowest) [slowest, slowestText] = [took, text];
    const split = splitCommand(text.trim());
    if (split && split.command + split.body !== text.trim()) fail('command split loses text', `${split.command}|${split.body}`);
    if (!r) return;
    asked++;
    if (EMOTE_MARKUP.test(r.asked)) fail('engine sees emote markup', r.asked);
    EMOTE_MARKUP.lastIndex = 0;
    if (/https?:\/\/[^\s⟦⟧]{3,}|\bwww\.[a-z]/i.test(r.asked)) fail('engine sees a link', r.asked);
    for (const link of LINKS) {
      // Glued to other text, an address legitimately takes what follows it.
      const whole = standsAlone(link, r.body);
      if (whole && !r.out.includes(link)) fail('a link of its own is lost or changed', `${link} -> ${r.out}`);
      if (whole && count(r.out.slice(r.command.length), link) > count(r.body, link)) fail('a link said twice', `${link} -> ${r.out}`);
    }
    for (const name of NAMES) {
      const own = standsAlone(name, r.body);
      if (own && !r.out.includes(name)) fail('a name of its own is lost', `${name} -> ${r.out}`);
      // Glued behind a letter or a mark it is no name ("c@sino"): only one standing alone counts here.
      if (own && standsAlone(name, r.asked)) fail('engine sees a name', r.asked);
    }
    const before = r.body.match(EMOTE_MARKUP) ?? [];
    const after = r.out.match(EMOTE_MARKUP) ?? [];
    // Broken markup typed by hand aside, emotes come back one for one, in order.
    if (how !== 'empty' && before.join() !== after.join()) fail('drawn emotes changed', `${before.join()} != ${after.join()} in ${r.out}`);
    // With an engine that only moves places about, nothing is lost or said twice.
    if ((how === 'same' || how === 'reverse' || how === 'padded' || how === 'glued') && !/[⟦⟧]/.test(r.body)) {
      if (bag(r.out.slice(r.command.length)) !== bag(r.body)) fail(`words lost or doubled (${how})`, r.out);
    }
  };

  it('keeps every property', () => {
    let i = 0;
    void fc.assert(
      fc.property(message, fc.constantFrom(...engines), (text, how) => {
        check(text, how);
        i++;
        return true;
      }),
      { numRuns: N, seed: SEED },
    );
    console.info(`inputs ${i}, asked ${asked}, exceptions ${thrown}, slowest ${slowest.toFixed(1)} ms on ${JSON.stringify(slowestText)}`);
    for (const [name, f] of failures) console.info(`FAIL ${name} [${f.how}] ${JSON.stringify(f.text)}\n     -> ${JSON.stringify(f.detail)}`);
    expect([...failures.keys()]).toEqual([]);
  });

  it('stays fast on long hostile drafts', () => {
    const hostile = ['a', 'a.', '@', '@a', 'https://', 'www.', '[emote:', '[emote:1:a]', '⟦', 'ａ', ',', 'PepeA', 'kkkk', 'a-', '/', 'a@', '.com', '！http://a'];
    let worst = 0;
    let which = '';
    for (const unit of hostile)
      for (const size of [500, 2_000]) {
        const text = unit.repeat(Math.ceil(size / unit.length));
        const t0 = performance.now();
        round(text, 'same');
        const ms = performance.now() - t0;
        if (ms > worst) [worst, which] = [ms, `${unit} x ${size}`];
      }
    console.info(`worst hostile draft ${worst.toFixed(0)} ms (${which})`);
    expect(worst).toBeLessThan(1_000);
  });
});
