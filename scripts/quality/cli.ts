/** The translation bench, step by step. How to use it, and the rule it applies: docs/translation-quality.md. */
import { parseArgs } from 'node:util';
import './page';
import { isSupportedLang, normalizeLang } from '~/shared/languages';
import { BATCH_MAX_ITEMS } from '~/shared/constants';
import { BenchError, runsIn } from './files';
import { judgeItems } from './judge';
import { prepare } from './prepare';
import { printed, score } from './score';
import { translate } from './translate';
import { VARIANTS } from './variants';
import { countWords, printedWords } from './words';

const say = (text: string): void => console.info(text);

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    input: { type: 'string' },
    out: { type: 'string' },
    run: { type: 'string', multiple: true },
    variant: { type: 'string', multiple: true },
    target: { type: 'string' },
    set: { type: 'string' },
    'lang-is': { type: 'string', default: 'channel' },
    'max-lines': { type: 'string', default: '2000' },
    cache: { type: 'string' },
    delay: { type: 'string', default: '4000' },
    batch: { type: 'string', default: '20' },
    endpoint: { type: 'string' },
    seed: { type: 'string', default: '1' },
  },
});

function need(name: 'input' | 'out' | 'target' | 'set' | 'cache'): string {
  const value = values[name];
  if (!value) throw new BenchError(`--${name} is missing`);
  return value;
}

function oneOf<T extends string>(name: string, value: string, allowed: readonly T[]): T {
  const found = allowed.find((a) => a === value);
  if (!found) throw new BenchError(`--${name} is ${allowed.join(' or ')}`);
  return found;
}

function whole(name: 'max-lines' | 'delay' | 'batch', min: number, max = Number.MAX_SAFE_INTEGER): number {
  const n = Number(values[name]);
  if (!Number.isInteger(n) || n < min || n > max) throw new BenchError(`--${name} is a whole number, ${max === Number.MAX_SAFE_INTEGER ? `${min} or more` : `${min} to ${max}`}`);
  return n;
}

/** `all`: every variant but the one that changes nothing. */
function variants(): string[] {
  const names = values.variant ?? [];
  if (names.length === 0) throw new BenchError('--variant is missing');
  return names.flatMap((name) => (name === 'all' ? Object.keys(VARIANTS).filter((n) => VARIANTS[n]!.ask) : [name]));
}

async function main(): Promise<void> {
  switch (positionals[0]) {
    case 'variants':
      for (const [name, v] of Object.entries(VARIANTS)) say(`${name.padEnd(20)} ${v.about}`);
      return;
    case 'prepare': {
      const target = normalizeLang(need('target'));
      if (!isSupportedLang(target)) throw new BenchError(`--target ${target} is not a language of the extension`);
      const all = await prepare({
        input: need('input'),
        out: need('out'),
        variants: variants(),
        target,
        set: oneOf('set', need('set'), ['tune', 'test']),
        langIs: oneOf('lang-is', values['lang-is'], ['channel', 'line']),
        maxLines: whole('max-lines', 1),
        seed: values.seed,
      });
      const [first] = all;
      say(`${first!.lines} lines of ${first!.channels} channels in the ${first!.set} set (${first!.otherSet} lines in the other)`);
      for (const s of all) say(`${s.variant}: ${s.leftByBoth} asked by neither, ${s.sentTheSame} asked the same, ${s.different} asked differently, ${s.kept} kept`);
      return;
    }
    case 'words': {
      const target = normalizeLang(need('target'));
      if (!isSupportedLang(target)) throw new BenchError(`--target ${target} is not a language of the extension`);
      const { lines, words } = await countWords({
        input: need('input'),
        target,
        set: oneOf('set', need('set'), ['tune', 'test']),
        langIs: oneOf('lang-is', values['lang-is'], ['channel', 'line']),
      });
      say(printedWords(lines, words));
      return;
    }
    case 'translate': {
      const t = await translate({ runs: runsIn(values.run ?? []), cache: need('cache'), delay: whole('delay', 0), batch: whole('batch', 1, BATCH_MAX_ITEMS), endpoint: values.endpoint }, say);
      for (const r of t.runs) say(`${r.dir}: ${r.lines} lines translated`);
      say(`${t.requests} requests`);
      const incomplete = t.runs.reduce((sum, r) => sum + r.incomplete, 0);
      if (incomplete > 0) throw new BenchError(`${incomplete} lines have no answer and are left out: run the same command again to ask for them`);
      return;
    }
    case 'judge-items': {
      for (const run of runsIn(values.run ?? [])) {
        const j = await judgeItems({ run, seed: values.seed });
        if (j.tooFew) say(`${run}: ${j.pairs} pairs, too few to judge. It stays in the score, not adopted.`);
        else say(`${run}: ${j.pairs} pairs to judge, ${j.shownTheSame} lines shown the same by both, ${j.controls} controls of each kind`);
      }
      return;
    }
    case 'score': {
      const { report, readBefore } = await score({ runs: runsIn(values.run ?? []), seed: values.seed });
      if (readBefore) say('Channels of this test set were read before. This is that reading; nothing was computed again.\n');
      say(printed(report));
      return;
    }
    default:
      throw new BenchError('usage: cli.ts variants | words | prepare | translate | judge-items | score (docs/translation-quality.md)');
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof BenchError ? err.message : err);
  process.exitCode = 1;
});
