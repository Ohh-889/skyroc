import { cn } from '@skyroc/utils';
import { Content } from 'radix-ui/popover';
import type { ComponentRef, RefAttributes } from 'react';
import { popoverVariants } from './popover-variants';
import type { PopoverContentProps } from './types';

const PopoverContent = (props: PopoverContentProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const { avoidCollisions = true, className, ref, sideOffset = 5, size, ...rest } = props;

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
};

PopoverContent.displayName = 'PopoverContent';

export default PopoverContent;
