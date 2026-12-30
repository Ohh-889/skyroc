'use client';

import { cn } from '@skyroc/utils';
import type { RenderProps } from 'input-otp';
import { OTPInput, OTPInputContext } from 'input-otp';
import type { ComponentRef, RefAttributes } from 'react';
import { inputOTPVariants } from './input-otp-variants';
import type { InputOTPRootProps } from './types';

const InputOtpRoot = (props: InputOTPRootProps & RefAttributes<ComponentRef<typeof OTPInput>>) => {
  const { children, className, containerClassName, ref, render, size: _, ...rest } = props;

  const { root } = inputOTPVariants();

  const sharedProps = {
    className: cn(root(), className),
    // The input is a sibling of the slots, so the disabled style has to live on their common container.
    // input 与格子是兄弟节点，禁用样式只能放在它们共同的容器上
    containerClassName: cn('has-[:disabled]:opacity-50', containerClassName),
    'data-slot': 'input-otp-root',
    ref,
    ...rest
  };

  // input-otp only provides its context for children, but InputOTPSlot needs it inside render too.
  // input-otp 只为 children 提供 context，而 render 中的 InputOTPSlot 同样需要它
  function renderWithContext(renderProps: RenderProps) {
    return <OTPInputContext.Provider value={renderProps}>{render?.(renderProps)}</OTPInputContext.Provider>;
  }

  if (render) {
    return (
      <OTPInput
        {...sharedProps}
        render={renderWithContext}
      />
    );
  }

  return <OTPInput {...sharedProps}>{children}</OTPInput>;
};

InputOtpRoot.displayName = 'InputOtpRoot';

export default InputOtpRoot;
