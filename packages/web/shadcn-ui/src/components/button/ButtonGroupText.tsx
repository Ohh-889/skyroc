import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { forwardRef } from 'react';
import type { ButtonGroupTextProps } from './types';

const ButtonGroupText = forwardRef<HTMLDivElement, ButtonGroupTextProps>((props, ref) => {
  const { asChild, className, ...rest } = props;

  const Comp = asChild ? Slot : 'div';
  const mergedCls = cn(
    'flex shrink-0 items-center gap-2 rounded-md border border-input bg-muted px-2.5 text-sm font-medium text-foreground',
    '[&_svg]:pointer-events-none [&_svg:not([class*=size-])]:size-4',
    className
  );

  return (
    <Comp
      {...rest}
      className={mergedCls}
      data-slot="button-group-text"
      ref={ref}
    />
  );
});

ButtonGroupText.displayName = 'ButtonGroupText';

export default ButtonGroupText;
