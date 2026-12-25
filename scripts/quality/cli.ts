/** The translation bench, step by step. How to use it, and the rule it applies: docs/translation-quality.md. */
import { parseArgs } from 'node:util';
import './page';
import { isSupportedLang, normalizeLang } from '~/shared/languages';
import { BenchError } from './files';
import { judgeItems } from './judge';
import { prepare } from './prepare';
import { printed, score } from './score';
import { translate } from './translate';
import { VARIANTS } from './variants';

const say = (text: string): void => console.info(text);

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    input: { type: 'string' },
    out: { type: 'string' },
    run: { type: 'string', multiple: true },
    variant: { type: 'string' },
    target: { type: 'string' },
    set: { type: 'string' },
    'lang-is': { type: 'string', default: 'channel' },
    'max-lines': { type: 'string', default: '2000' },
    cache: { type: 'string' },
    delay: { type: 'string', default: '4000' },
    endpoint: { type: 'string' },
    seed: { type: 'string', default: '1' },
  },
});

function need(name: 'input' | 'out' | 'variant' | 'target' | 'set' | 'cache'): string {
  const value = values[name];
  if (!value) throw new BenchError(`--${name} is missing`);
  return value;
}

function oneOf<T extends string>(name: string, value: string, allowed: readonly T[]): T {
  const found = allowed.find((a) => a === value);
  if (!found) throw new BenchError(`--${name} is ${allowed.join(' or ')}`);
  return found;
}

function whole(name: 'max-lines' | 'delay', min: number): number {
  const n = Number(values[name]);
  if (!Number.isInteger(n) || n < min) throw new BenchError(`--${name} is a whole number, ${min} or more`);
  return n;
}

function oneRun(): string {
  const [run, ...more] = values.run ?? [];
  if (!run || more.length > 0) throw new BenchError('one --run is needed');
  return run;
}

async function main(): Promise<void> {
  switch (positionals[0]) {
    case 'variants':
      for (const [name, v] of Object.entries(VARIANTS)) say(`${name.padEnd(20)} ${v.about}`);
      return;
    case 'prepare': {
      const target = normalizeLang(need('target'));
      if (!isSupportedLang(target)) throw new BenchError(`--target ${target} is not a language of the extension`);
      const s = await prepare({
        input: need('input'),
        out: need('out'),
        variant: need('variant'),
        target,
        set: oneOf('set', need('set'), ['tune', 'test']),
        langIs: oneOf('lang-is', values['lang-is'], ['channel', 'line']),
        maxLines: whole('max-lines', 1),
        seed: values.seed,
      });
      say(`${s.lines} lines of ${s.channels} channels in the ${s.set} set (${s.otherSet} lines in the other)`);
      say(`${s.leftByBoth} asked by neither, ${s.sentTheSame} asked the same, ${s.different} asked differently, ${s.kept} kept`);
      return;
    }
    case 'translate': {
      const t = await translate({ input: need('input'), run: oneRun(), cache: need('cache'), delay: whole('delay', 0), endpoint: values.endpoint }, say);
      say(`${t.lines} lines translated with ${t.requests} requests`);
      if (t.incomplete > 0) throw new BenchError(`${t.incomplete} lines have no answer and are left out: run the same command again to ask for them`);
      return;
    }
    case 'judge-items': {
      const j = await judgeItems({ run: oneRun(), seed: values.seed });
      say(`${j.pairs} pairs to judge, ${j.shownTheSame} lines shown the same by both, ${j.controls} controls of each kind`);
      return;
    }
    case 'score': {
      const { report, readBefore } = await score({ runs: values.run ?? [], seed: values.seed });
      if (readBefore) say('Channels of this test set were read before. This is that reading; nothing was computed again.\n');
      say(printed(report));
      return;
    }
    default:
      throw new BenchError('usage: cli.ts variants | prepare | translate | judge-items | score (docs/translation-quality.md)');
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof BenchError ? err.message : err);
  process.exitCode = 1;
});
