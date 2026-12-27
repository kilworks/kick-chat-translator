import { afterEach, expect, it } from 'vitest';
import { openReport } from './report';

/** What a keyboard and a screen reader get from the report box. */
const line = { original: 'hej', translated: 'hi', from: 'pl', to: 'en', provider: 'google' } as const;

afterEach(() => {
  document.body.innerHTML = '';
});

const open = (): HTMLDialogElement => {
  openReport(line);
  return document.querySelector<HTMLDialogElement>('#kt-report')!;
};

it('names the box, its choices and its text, and lets one reason be picked', () => {
  const box = open();
  expect(document.getElementById(box.getAttribute('aria-labelledby')!)!.textContent).toBe('Report this translation');
  expect(box.querySelector('fieldset > legend')!.textContent).toBe('What is wrong?');
  const radios = [...box.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  expect(new Set(radios.map((r) => r.name)).size).toBe(1);
  expect(radios[0]!.name).not.toBe('');
  expect(radios.map((r) => r.checked)).toEqual([true, false, false, false]);
  const text = box.querySelector('textarea')!;
  expect(text.readOnly).toBe(true);
  expect(text.dir).toBe('auto');
  const note = document.getElementById(text.getAttribute('aria-labelledby')!)!;
  expect(note.getAttribute('role')).toBe('status');
  expect(note.textContent).toContain('Nothing is sent from here');
  const better = box.querySelector<HTMLInputElement>('input[type="text"]')!;
  expect(better.dir).toBe('auto');
  expect(better.maxLength).toBe(300);
  const buttons = [...box.querySelectorAll('button')];
  expect(buttons.map((b) => [b.type, b.textContent])).toEqual([['button', 'Copy and open Discord'], ['button', 'No thanks']]);
});

it('keeps one box only, and "No thanks" closes it', () => {
  open();
  const box = open();
  expect(document.querySelectorAll('#kt-report')).toHaveLength(1);
  box.querySelectorAll('button')[1]!.click();
  expect(document.querySelector('#kt-report')).toBeNull();
});
