import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { popoverVariants } from './popover-variants';
import type { PopoverHeaderProps } from './types';

const PopoverHeader = forwardRef<HTMLDivElement, PopoverHeaderProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { header } = popoverVariants({ size });

  const mergedCls = cn(header(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="popover-header"
      ref={ref}
    />
  );
});

PopoverHeader.displayName = 'PopoverHeader';

export default PopoverHeader;
