import { useEffect, useRef, useState } from 'preact/hooks';
import { useOnLeave } from '../useOnLeave';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** A lower number deletes stored data. 180 may be 18000 half typed, so a page that closes does not save it. */
  loweringDeletes?: boolean;
  onCommit: (v: number) => void;
}

/**
 * A whole number, saved when the reader is done with it.
 *
 * It used to save on every keystroke: clearing the box posted 0, which the schema
 * refuses ("Not saved."), and typing 15000 saved 1, 15, 150 and 1500 on the way.
 * The text is held here, shown invalid while it is out of range or empty, saved on
 * change (blur, Enter, the spinner, the page closing) and put back to the saved value when it cannot be.
 */
export function NumberInput({ label, value, min, max, step, loweringDeletes, onCommit }: Props) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const n = Number(text);
  const valid = text.trim() !== '' && Number.isInteger(n) && n >= min && n <= max;
  // A number already sent is not sent again: refused, it would come back over a later reset.
  const unsent = useRef(false);
  useOnLeave(() => {
    if (unsent.current && valid && n !== value && !(loweringDeletes && n < value)) onCommit(n);
  });
  return (
    <input
      aria-label={label}
      type="number"
      class="kt-input"
      min={min}
      max={max}
      step={step}
      value={text}
      aria-invalid={valid ? undefined : true}
      onInput={(e) => {
        unsent.current = true;
        setText((e.target as HTMLInputElement).value);
      }}
      onChange={() => {
        unsent.current = false;
        if (valid) onCommit(n);
        else setText(String(value));
      }}
      onBlur={() => {
        if (!valid) setText(String(value));
      }}
    />
  );
}
