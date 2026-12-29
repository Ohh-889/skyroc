import { cn } from '@skyroc/utils';
import { Description } from 'radix-ui/popover';
import { forwardRef } from 'react';
import { popoverVariants } from './popover-variants';
import type { PopoverDescriptionProps } from './types';

const PopoverDescription = forwardRef<HTMLParagraphElement, PopoverDescriptionProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { description } = popoverVariants({ size });

  const mergedCls = cn(description(), className);

  return (
    <Description
      {...rest}
      className={mergedCls}
      data-slot="popover-description"
      ref={ref}
    />
  );
});

PopoverDescription.displayName = 'PopoverDescription';

export default PopoverDescription;
