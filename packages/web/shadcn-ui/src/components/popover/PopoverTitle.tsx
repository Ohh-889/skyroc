import { cn } from '@skyroc/utils';
import { Title } from 'radix-ui/popover';
import { forwardRef } from 'react';
import { popoverVariants } from './popover-variants';
import type { PopoverTitleProps } from './types';

const PopoverTitle = forwardRef<HTMLHeadingElement, PopoverTitleProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { title } = popoverVariants({ size });

  const mergedCls = cn(title(), className);

  return (
    <Title
      {...rest}
      className={mergedCls}
      data-slot="popover-title"
      ref={ref}
    />
  );
});

PopoverTitle.displayName = 'PopoverTitle';

export default PopoverTitle;
