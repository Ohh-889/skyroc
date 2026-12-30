import { cn } from '@skyroc/utils';
import { Viewport } from 'radix-ui/scroll-area';
import type { ComponentRef, RefAttributes } from 'react';

import { scrollAreaVariants } from './scroll-area-variants';
import type { ScrollAreaViewportProps } from './types';

const ScrollAreaViewport = (props: ScrollAreaViewportProps & RefAttributes<ComponentRef<typeof Viewport>>) => {
  const { className, ref, ...rest } = props;

  const { viewport } = scrollAreaVariants();

  const mergedCls = cn(viewport(), className);

  return (
    <Viewport
      className={mergedCls}
      data-slot="scroll-area-viewport"
      {...rest}
      ref={ref}
    />
  );
};

ScrollAreaViewport.displayName = 'ScrollAreaViewport';

export default ScrollAreaViewport;
