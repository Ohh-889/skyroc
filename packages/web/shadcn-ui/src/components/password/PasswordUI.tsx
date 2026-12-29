'use client';

import { cn } from '@skyroc/utils';
import { Eye, EyeOff } from 'lucide-react';
import { useControllableState } from 'radix-ui/internal';
import { forwardRef } from 'react';
import { inputVariants } from '../input/input-variants';
import Input from '../input/InputUI';
import type { PasswordProps } from './types';

const PasswordUI = forwardRef<HTMLInputElement, PasswordProps>((props, ref) => {
  const {
    classNames,
    defaultVisible = false,
    disabled,
    hiddenIcon,
    hideLabel = 'Hide password',
    onVisibleChange,
    showLabel = 'Show password',
    trailing,
    visible: visibleProp,
    visibleIcon,
    ...rest
  } = props;

  const [visible, setVisible] = useControllableState({
    defaultProp: defaultVisible,
    onChange: onVisibleChange,
    prop: visibleProp
  });

  const { visible: visibleCls } = inputVariants();

  const mergedVisibleCls = cn(
    'flex shrink-0 items-center justify-center border-0 bg-transparent p-0 text-inherit',
    visibleCls(),
    'disabled:pointer-events-none disabled:opacity-50',
    classNames?.visible
  );

  function toggleVisible() {
    setVisible(!visible);
  }

  const VisibleIcon = visible ? visibleIcon || <Eye /> : hiddenIcon || <EyeOff />;

  return (
    <Input
      aria-roledescription="Password"
      autoComplete="off"
      classNames={classNames}
      data-slot="password"
      disabled={disabled}
      ref={ref}
      {...rest}
      // eslint-disable-next-line react/jsx-props-no-multi-spaces
      trailing={
        <>
          {trailing}

          <button
            aria-label={visible ? hideLabel : showLabel}
            className={mergedVisibleCls}
            data-slot="password-visible"
            disabled={disabled}
            onClick={toggleVisible}
            type="button"
          >
            {VisibleIcon}
          </button>
        </>
      }
      // Keep `type` after the spread so it always follows the visible state.
      // type 必须放在展开之后，确保始终由可见状态决定
      type={visible ? 'text' : 'password'}
    />
  );
});

PasswordUI.displayName = 'PasswordUI';

export default PasswordUI;
