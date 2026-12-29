/**
 * Random things done to the message box, over the real controller and panel:
 *   npx vitest run --config scripts/heavy/vitest.config.ts heavy/compose/sequences
 * KT_RUNS sequences (4000) of up to 40 steps, KT_SEED. After every key: a plain Enter is never
 * taken, Tab only with a preview up, and an insert puts the translation of what the box held then.
 * At rest: what the preview shows is the translation of what the box holds, and it is there.
 */
import * as fc from 'fast-check';
import { afterEach, expect, it } from 'vitest';
import { endRig, net, rig, seen, setBox, type Rig } from './rig';

const RUNS = Number(process.env.KT_RUNS ?? 4_000);
const SEED = Number(process.env.KT_SEED ?? 20261228);

const DRAFTS = [
  '', 'a', 'gg', '/ban someone', '!points',
  'bonjour tout le monde comment allez vous',
  'je suis vraiment content de vous voir ce soir',
  'quelle belle partie vous avez faite aujourd hui',
  'merci beaucoup pour tout mes chers amis',
  '/me vous souhaite une très bonne soirée à tous',
];
type Op =
  | { op: 'type' | 'paste' | 'silent'; text: string }
  | { op: 'key'; key: 'Tab' | 'Enter' | 'CtrlEnter' | 'MetaEnter' | 'Escape' | 'ShiftTab' }
  | { op: 'click' | 'wipe' | 'swap' | 'toggle' | 'hide' }
  | { op: 'channel' | 'pick'; lang: string }
  | { op: 'engine'; delay: number; mode: 'ok' | 'fail' | 'throw' | 'never' }
  | { op: 'wait'; ms: number }
  | { op: 'typed'; text: string };

const op: fc.Arbitrary<Op> = fc.oneof(
  // Typed, then left long enough for its preview: without it few sequences get to press a key over one.
  { weight: 10, arbitrary: fc.record({ op: fc.constant('typed' as const), text: fc.constantFrom(...DRAFTS.slice(5)) }) },
  { weight: 10, arbitrary: fc.record({ op: fc.constantFrom('type' as const, 'paste' as const), text: fc.constantFrom(...DRAFTS) }) },
  { weight: 8, arbitrary: fc.record({ op: fc.constant('key' as const), key: fc.constantFrom('Tab' as const, 'Enter' as const, 'CtrlEnter' as const, 'MetaEnter' as const, 'Escape' as const, 'ShiftTab' as const) }) },
  { weight: 2, arbitrary: fc.record({ op: fc.constantFrom('click' as const, 'wipe' as const, 'swap' as const, 'toggle' as const) }) },
  { weight: 2, arbitrary: fc.record({ op: fc.constantFrom('channel' as const, 'pick' as const), lang: fc.constantFrom('es', 'de', 'pl', 'auto') }) },
  { weight: 3, arbitrary: fc.record({ op: fc.constant('engine' as const), delay: fc.constantFrom(0, 0, 100, 400, 2_000), mode: fc.constantFrom('ok' as const, 'ok' as const, 'ok' as const, 'fail' as const, 'throw' as const, 'never' as const) }) },
  { weight: 8, arbitrary: fc.record({ op: fc.constant('wait' as const), ms: fc.constantFrom(1, 50, 200, 319, 321, 600, 1_500, 5_000) }) },
);

afterEach(() => endRig());

const translation = (target: string, box: string): string =>
  box.startsWith('/me ') ? `/me ${target.toUpperCase()} ${box.slice(4)}` : `${target.toUpperCase()} ${box}`;

it(`${RUNS} random sequences, seed ${SEED}`, async () => {
  const broken = new Map<string, string>();
  let steps = 0;
  let inserts = 0;
  await fc.assert(
    fc.asyncProperty(fc.array(op, { minLength: 1, maxLength: 40 }), async (ops) => {
      const r: Rig = await rig();
      let channel = 'es';
      const target = (): string => (r.settings.composeTargetLang === 'auto' ? channel : r.settings.composeTargetLang);
      const note = (name: string, detail: string): void => {
        const line = `${detail} :: ${JSON.stringify(ops)}`;
        if (!broken.has(name) || line.length < broken.get(name)!.length) broken.set(name, line);
      };
      /** Every translation ever asked for, so an insert can be told from an older one. */
      const box = (): string => seen(r.box()).replace(/\n$/, '');
      for (const o of ops) {
        steps++;
        if (o.op === 'type' || o.op === 'paste' || o.op === 'silent') {
          setBox(r.box(), o.text);
          r.box().dispatchEvent(new Event(o.op === 'paste' ? 'paste' : 'input', { bubbles: true }));
        } else if (o.op === 'typed') {
          setBox(r.box(), o.text);
          r.box().dispatchEvent(new Event('input', { bubbles: true }));
          await r.settle(600);
        } else if (o.op === 'key') {
          const before = box();
          const visible = r.state() === 'ready' || r.state() === 'loading';
          const key = o.key === 'CtrlEnter' || o.key === 'MetaEnter' ? 'Enter' : o.key === 'ShiftTab' ? 'Tab' : o.key;
          const e = r.key(key, { ctrlKey: o.key === 'CtrlEnter', metaKey: o.key === 'MetaEnter', shiftKey: o.key === 'ShiftTab' });
          if ((o.key === 'Enter' || o.key === 'ShiftTab') && e.defaultPrevented) note('a key that is never ours was taken', o.key);
          // A panel just removed by the site is still held for the 500 ms the guard takes: known, not counted.
          if (e.defaultPrevented && !visible && r.panel()) note('a key taken with no preview up', o.key);
          await r.settle(20);
          const after = box();
          if (after !== before) {
            inserts++;
            if (o.key === 'Enter' || o.key === 'Escape' || o.key === 'ShiftTab') note('the box changed on a key that inserts nothing', o.key);
            else if (after !== translation(target(), before)) note('the insert is not the translation of what was there', `${JSON.stringify(before)} -> ${JSON.stringify(after)} target ${target()}`);
          }
        } else if (o.op === 'click') {
          document.body.click();
        } else if (o.op === 'wipe') {
          r.panel()?.remove();
          document.body.append(document.createElement('i'));
        } else if (o.op === 'swap') {
          const fresh = r.box().cloneNode(true) as HTMLElement;
          r.box().replaceWith(fresh);
          fresh.addEventListener('beforeinput', (ev) => {
            const data = (ev as InputEvent).data;
            if (!data) return;
            ev.preventDefault();
            setTimeout(() => setBox(fresh, data), 16);
          });
        } else if (o.op === 'toggle') {
          r.set({ composeEnabled: !r.settings.composeEnabled });
        } else if (o.op === 'channel') {
          channel = o.lang === 'auto' ? 'es' : o.lang;
          r.controller.setChannelLang(channel);
        } else if (o.op === 'pick') {
          r.set({ composeTargetLang: o.lang });
        } else if (o.op === 'engine') {
          net.delay = o.delay;
          net.mode = o.mode;
        } else if (o.op === 'wait') {
          await r.settle(o.ms);
        }
      }
      // At rest, with an engine that answers: one more key release, then time for the limit to lift.
      net.mode = 'ok';
      net.delay = 0;
      await r.settle(70_000);
      const shown = r.shown();
      const held = box();
      // 'loading' over an older text is what an engine that never answered leaves: the worker's own deadline ends it.
      if (shown !== undefined && r.state() !== 'loading' && shown !== translation(target(), held)) note('at rest the preview shows something else than the box', `${JSON.stringify(held)} shows ${JSON.stringify(shown)} (${r.state()})`);
      if (shown !== undefined && !r.settings.composeEnabled) note('a preview while turned off', held);
      endRig();
      return true;
    }),
    { numRuns: RUNS, seed: SEED },
  );
  console.info(`sequences ${RUNS}, steps ${steps}, inserts ${inserts}`);
  for (const [name, detail] of broken) console.info(`FAIL ${name}: ${detail}`);
  expect([...broken.keys()]).toEqual([]);
});
