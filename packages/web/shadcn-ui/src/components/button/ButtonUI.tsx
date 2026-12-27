'use client';

import { cn } from '@skyroc/utils';
import { Loader2 } from 'lucide-react';
import { Slot } from 'radix-ui/slot';
import { forwardRef } from 'react';
import { buttonVariants } from './button-variants';
import type { ButtonProps } from './types';

const Button = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const {
    asChild = false,
    children,
    className,
    color,
    disabled,
    fitContent,
    leading,
    loading,
    shadow,
    shape,
    size,
    trailing,
    variant,
    ...rest
  } = props;

  const isDisabled = loading || disabled;

  const Comp = asChild ? Slot : 'button';

  const mergedCls = cn(buttonVariants({ color, fitContent, shadow, size, shape, variant }), className);

  if (asChild) {
    return (
      <Comp
        className={mergedCls}
        disabled={isDisabled}
        ref={ref}
        {...rest}
      >
        {children}
      </Comp>
    );
  }

  return (
    <Comp
      className={mergedCls}
      disabled={isDisabled}
      ref={ref}
      role="button"
      {...rest}
    >
      {loading ? leading || <Loader2 className="me-2 h-4 w-4 animate-spin" /> : leading}
      {children}
      {trailing}
    </Comp>
  );
});

Button.displayName = 'ButtonUI';

export default Button;
