'use client';

import { cn } from '@skyroc/utils';
import { Minus, Plus, X } from 'lucide-react';
import { useComposedRefs } from 'radix-ui/internal';
import type { RefAttributes } from 'react';
import { useRef, useState } from 'react';
import { numberInputVariants } from './number-input-variants';
import NumberInputControl from './NumberInputControl';
import type { NumberInputProps } from './types';

function parseNumberValue(v: string): number | undefined {
  if (v === '' || v === '-') return undefined;
  const n = Number(v);
  return Number.isNaN(n) ? undefined : n;
}

// eslint-disable-next-line complexity
const NumberInputUI = (props: NumberInputProps & RefAttributes<HTMLInputElement>) => {
  const {
    center,
    className,
    classNames,
    clearable,
    controlProps,
    decrementIcon,
    defaultValue,
    disabled,
    incrementIcon,
    leading,
    max,
    min,
    onChange,
    onValueChange,
    readOnly,
    ref,
    size,
    step = 1,
    trailing,
    value: valueProp,
    ...rest
  } = props;

  const { clearable: clearableCls, decrement, increment, root } = numberInputVariants({ size, center });

  const inputRef = useRef<HTMLInputElement>(null);
  const composedRefs = useComposedRefs(inputRef, ref);

  const inputProps = { ...rest, ...controlProps };

  const [innerValue, setInnerValue] = useState(valueProp ?? defaultValue);
  const [prevValueProp, setPrevValueProp] = useState(valueProp);

  // Mirror the controlled value, so that clearing it to `undefined` does not bring back an earlier inner value.
  // 同步受控值，避免受控值清空为 undefined 后显示之前的内部值
  if (valueProp !== prevValueProp) {
    setPrevValueProp(valueProp);
    setInnerValue(valueProp);
  }

  const value = valueProp ?? innerValue;
  const valueText = value === undefined ? '' : String(value);
  const numericValue = parseNumberValue(valueText);

  // Text being typed, which may not be a complete number yet, such as `-` or `1.`.
  // 正在键入的文本，可能还不是完整的数字，例如 `-` 或 `1.`
  const [draft, setDraft] = useState<string | null>(null);

  // Drop the draft once it no longer matches the value, for example after the parent changes it.
  // 草稿与当前值不一致时（例如父组件修改了值）以当前值为准
  const displayValue = draft !== null && parseNumberValue(draft) === numericValue ? draft : valueText;

  // ---------------------------
  // Tools
  // ---------------------------

  const clamp = (n: number) => {
    let x = n;
    if (min !== undefined) x = Math.max(x, min);
    if (max !== undefined) x = Math.min(x, max);
    return x;
  };

  const changeInputText = (text: string) => {
    const input = inputRef.current!;

    // React skips onChange if `value` is set directly, so use the native setter and dispatch an input event.
    // 直接赋值不会触发 onChange，需调用原生 setter 并派发 input 事件
    const setNativeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setNativeValue?.call(input, text);

    input.dispatchEvent(new Event('input', { bubbles: true }));
  };

  // ---------------------------
  // Common reusable boolean flags
  // ---------------------------

  const isInteractable = !disabled && !readOnly;
  const hasValue = numericValue !== undefined;
  const hasMin = min !== undefined && hasValue;
  const hasMax = max !== undefined && hasValue;

  const isDecrementDisabled = !isInteractable || (hasMin && numericValue! <= min!);

  const isIncrementDisabled = !isInteractable || (hasMax && numericValue! >= max!);

  // ---------------------------
  // Events
  // ---------------------------

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    // The exponent is only for stepped values such as `1e-7`; it cannot be typed character by character.
    // 指数部分仅用于增减得到的值（如 `1e-7`），无法逐字符键入
    if (!/^-?\d*(?:\.\d*)?(?:e[+-]?\d+)?$/.test(raw)) return;

    const nextValue = parseNumberValue(raw);

    setDraft(raw);

    if (nextValue !== value) {
      setInnerValue(nextValue);
      onValueChange?.(nextValue);
    }

    onChange?.(e);
  };

  // Apply the range and tidy up unfinished text once typing ends.
  // 键入结束后应用范围限制，并整理未输完的文本
  const commit = () => {
    if (!isInteractable) return;

    const text = numericValue === undefined ? '' : String(clamp(numericValue));

    if (text !== displayValue) changeInputText(text);

    setDraft(null);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    commit();
    inputProps.onBlur?.(e);
  };

  const stepChange = (amount: number) => {
    if (!isInteractable) return;

    const next = (numericValue ?? 0) + amount;

    // Remove floating point errors such as 0.1 + 0.2 = 0.30000000000000004.
    // 消除浮点误差，例如 0.1 + 0.2 = 0.30000000000000004
    const rounded = Number.isInteger(next) ? next : Number(next.toPrecision(15));

    changeInputText(String(clamp(rounded)));
  };

  const handleIncrement = () => stepChange(step);
  const handleDecrement = () => stepChange(-step);

  const handleClear = () => {
    if (!isInteractable) return;
    changeInputText('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    inputProps.onKeyDown?.(e);

    if (!isInteractable || e.defaultPrevented) return;

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleIncrement();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleDecrement();
    } else if (e.key === 'Enter') {
      commit();
    } else if (e.key === 'Escape') {
      inputRef.current?.blur();
    }
  };

  // ---------------------------
  // Classes
  // ---------------------------

  const mergedCls = cn(root(), className || classNames?.root);
  const mergedClearableCls = cn(clearableCls(), classNames?.clearable);
  const mergedDecrementCls = cn(decrement(), classNames?.decrement);
  const mergedIncrementCls = cn(increment(), classNames?.increment);

  return (
    <div
      className={mergedCls}
      data-disabled={disabled ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
      data-slot="number-input-root"
      role="group"
    >
      {leading}

      {/* Input */}
      <NumberInputControl
        {...inputProps}
        aria-valuenow={numericValue}
        center={center}
        className={classNames?.control}
        disabled={disabled}
        max={max}
        min={min}
        readOnly={readOnly}
        ref={composedRefs}
        size={size}
        value={displayValue}
        onBlur={handleBlur}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
      />

      {/* Clear */}
      {clearable && displayValue !== '' && isInteractable ? (
        <X
          className={mergedClearableCls}
          onClick={handleClear}
        />
      ) : null}

      {trailing}

      {/* Decrement */}
      <button
        aria-label="Decrement"
        className={mergedDecrementCls}
        data-disabled={isDecrementDisabled ? '' : undefined}
        data-slot="number-input-decrement"
        disabled={isDecrementDisabled}
        tabIndex={-1}
        type="button"
        onClick={handleDecrement}
      >
        {decrementIcon || <Minus />}
      </button>

      {/* Increment */}
      <button
        aria-label="Increment"
        className={mergedIncrementCls}
        data-disabled={isIncrementDisabled ? '' : undefined}
        data-slot="number-input-increment"
        disabled={isIncrementDisabled}
        tabIndex={-1}
        type="button"
        onClick={handleIncrement}
      >
        {incrementIcon || <Plus />}
      </button>
    </div>
  );
};

NumberInputUI.displayName = 'NumberInputUI';
export default NumberInputUI;
