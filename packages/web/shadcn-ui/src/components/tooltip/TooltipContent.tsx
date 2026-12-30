import { cn } from '@skyroc/utils';
import { Content, Portal } from 'radix-ui/tooltip';
import type { ComponentRef, RefAttributes } from 'react';

import { tooltipVariants } from './tooltip-variants';
import type { TooltipContentProps } from './types';

const TooltipContent = (props: TooltipContentProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const { avoidCollisions = true, className, ref, sideOffset = 8, size, ...rest } = props;

  const { content } = tooltipVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <Portal>
      <Content
        avoidCollisions={avoidCollisions}
        className={mergedCls}
        ref={ref}
        sideOffset={sideOffset}
        {...rest}
      />
    </Portal>
  );
};

TooltipContent.displayName = 'TooltipContent';

export default TooltipContent;
