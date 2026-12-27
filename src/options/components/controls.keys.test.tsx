import { afterEach, expect, it, vi } from 'vitest';
import { render } from 'preact';
import type { VNode } from 'preact';
import { NumberInput } from './NumberInput';
import { Segmented } from './Segmented';

/** The edges of the number field and the keys of a radio group. */
let host: HTMLDivElement | undefined;

function mount(node: VNode): HTMLDivElement {
  host = document.createElement('div');
  document.body.appendChild(host);
  render(node, host);
  return host;
}
const tick = () => new Promise((r) => setTimeout(r, 40));

afterEach(() => {
  if (host) render(null, host);
  host?.remove();
  host = undefined;
});

it.each([
  ['1', true],
  ['50', true],
  ['0', false],
  ['51', false],
  ['2.5', false],
  ['', false],
])('takes "%s" between 1 and 50: %s', async (typed, ok) => {
  const onCommit = vi.fn();
  const input = mount(<NumberInput label="n" value={3} min={1} max={50} onCommit={onCommit} />).querySelector('input')!;
  await tick(); // the first effect sets the saved value back
  input.value = typed;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await tick();
  expect(input.getAttribute('aria-invalid')).toBe(ok ? null : 'true');
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await tick();
  expect(onCommit.mock.calls).toEqual(ok ? [[Number(typed)]] : []);
});

it('shows a value changed elsewhere', async () => {
  const el = mount(<NumberInput label="n" value={3} min={1} max={50} onCommit={() => {}} />);
  render(<NumberInput label="n" value={9} min={1} max={50} onCommit={() => {}} />, el);
  await tick();
  expect(el.querySelector('input')!.value).toBe('9');
});

it('keeps the arrows, Home and End from scrolling the page, and leaves other keys alone', () => {
  const onChange = vi.fn();
  const options = ['a', 'b', 'c'].map((v) => ({ value: v, label: v }));
  const el = mount(<Segmented label="s" value="a" options={options} onChange={onChange} />);
  const first = el.querySelector<HTMLElement>('[role="radio"]')!;
  const press = (key: string, extra: KeyboardEventInit = {}) => {
    const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra });
    first.dispatchEvent(e);
    return e.defaultPrevented;
  };
  for (const [key, to] of [['ArrowRight', 'b'], ['ArrowDown', 'b'], ['ArrowLeft', 'c'], ['ArrowUp', 'c'], ['Home', 'a'], ['End', 'c']] as const) {
    expect(press(key)).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(to);
  }
  onChange.mockClear();
  expect(press('Tab')).toBe(false);
  expect(press('ArrowLeft', { altKey: true })).toBe(false);
  expect(onChange).not.toHaveBeenCalled();
});
