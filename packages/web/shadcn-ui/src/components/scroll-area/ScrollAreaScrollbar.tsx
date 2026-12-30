import { cn } from '@skyroc/utils';
import { Scrollbar } from 'radix-ui/scroll-area';
import type { ComponentRef, RefAttributes } from 'react';

import { scrollAreaVariants } from './scroll-area-variants';
import type { ScrollAreaScrollbarProps } from './types';

const ScrollAreaScrollbar = (props: ScrollAreaScrollbarProps & RefAttributes<ComponentRef<typeof Scrollbar>>) => {
  const { className, orientation, ref, size, ...rest } = props;

  const { scrollbar } = scrollAreaVariants({ orientation, size });

  const mergedCls = cn(scrollbar(), className);

  return (
    <Scrollbar
      className={mergedCls}
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      {...rest}
      ref={ref}
    />
  );
};

ScrollAreaScrollbar.displayName = 'ScrollAreaScrollbar';

export default ScrollAreaScrollbar;
