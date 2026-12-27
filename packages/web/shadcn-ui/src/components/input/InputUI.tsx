'use client';

import { cn } from '@skyroc/utils';
import { X } from 'lucide-react';
import { useComposedRefs } from 'radix-ui/internal';
import { forwardRef, useRef } from 'react';
import { inputVariants } from './input-variants';
import type { InputProps } from './types';

const InputUI = forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  const { className, classNames, clearable, disabled, leading, readOnly, size, trailing, ...rest } = props;

  const { clearable: clearableCls, control, root } = inputVariants({ size });

  const mergedCls = cn(root(), className || classNames?.root);

  const interRef = useRef<HTMLInputElement>(null);

  const inputRefs = useComposedRefs(interRef, ref);

  const mergedClearableCls = cn(clearableCls(), classNames?.clearable);

  const mergedControlCls = cn(control(), classNames?.control);

  const isDisabled = disabled || readOnly;

  function handleClear() {
    const input = interRef.current!;

    // React overrides `value` on the element and skips onChange if it is set directly, so use the native setter.
    // React 重写了元素的 value，直接赋值不会触发 onChange，需调用原生 setter
    const setNativeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setNativeValue?.call(input, '');

    const event = new Event('input', { bubbles: true });
    input.dispatchEvent(event);
  }

  return (
    <div
      className={mergedCls}
      data-disabled={disabled ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
      data-slot="input-root"
      role="group"
    >
      {leading}

      <input
        aria-disabled={disabled ? true : undefined}
        aria-roledescription="Input"
        autoCorrect="off"
        className={mergedControlCls}
        data-disabled={disabled ? '' : undefined}
        data-readonly={readOnly ? '' : undefined}
        data-slot="input"
        disabled={isDisabled}
        readOnly={readOnly}
        ref={inputRefs}
        spellCheck="false"
        tabIndex={0}
        {...rest}
      />

      {clearable && !isDisabled ? (
        <X
          className={mergedClearableCls}
          data-slot="input-clearable"
          onClick={handleClear}
        />
      ) : null}

      {trailing}
    </div>
  );
});

InputUI.displayName = 'InputUI';

export default InputUI;
