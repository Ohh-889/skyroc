'use client';

import type { ComponentRef, RefAttributes } from 'react';
import { Fragment } from 'react';
import InputOTPGroup from './InputOTPGroup';
import InputOtpRoot from './InputOtpRoot';
import InputOTPSeparator from './InputOTPSeparator';
import InputOTPSlot from './InputOTPSlot';
import type { InputOTPProps } from './types';

const InputOTPUI = (props: InputOTPProps & RefAttributes<ComponentRef<typeof InputOtpRoot>>) => {
  const {
    className,
    classNames,
    groupProps,
    inputCount = 6,
    mask,
    placeholder,
    ref,
    separator,
    separatorProps,
    size,
    slotProps,
    ...rest
  } = props;

  const isSeparator = Boolean(separator);

  // Each slot shows the placeholder character at its own index, so a single character is repeated for all slots.
  // 每个格子按序号取占位字符，因此单个字符需重复填满所有格子
  const slotPlaceholder = placeholder?.length === 1 ? placeholder.repeat(inputCount) : placeholder;

  return (
    <InputOtpRoot
      className={className || classNames?.root}
      maxLength={inputCount}
      placeholder={slotPlaceholder}
      ref={ref}
      {...rest}
    >
      <InputOTPGroup
        className={classNames?.group}
        separate={isSeparator}
        size={size}
        {...groupProps}
      >
        {Array.from({ length: inputCount }).map((_, index) => (
          <Fragment key={String(index)}>
            <InputOTPSlot
              className={classNames?.input}
              mask={mask}
              separate={isSeparator}
              size={size}
              {...slotProps}
              index={index}
            />

            {isSeparator && index !== inputCount - 1 ? (
              <InputOTPSeparator
                className={classNames?.separator}
                size={size}
                {...separatorProps}
              >
                {separator}
              </InputOTPSeparator>
            ) : null}
          </Fragment>
        ))}
      </InputOTPGroup>
    </InputOtpRoot>
  );
};

InputOTPUI.displayName = 'InputOTPUI';

export default InputOTPUI;
