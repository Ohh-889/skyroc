import { cn } from '@skyroc/utils';
import { Content } from 'radix-ui/popover';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { popoverVariants } from './popover-variants';
import type { PopoverContentProps } from './types';

const PopoverContent = forwardRef<ComponentRef<typeof Content>, PopoverContentProps>((props, ref) => {
  const { avoidCollisions = true, className, sideOffset = 5, size, ...rest } = props;

  const { content } = popoverVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <Content
      avoidCollisions={avoidCollisions}
      className={mergedCls}
      data-slot="popover-content"
      sideOffset={sideOffset}
      {...rest}
      ref={ref}
    />
  );
});

PopoverContent.displayName = 'PopoverContent';

export default PopoverContent;
