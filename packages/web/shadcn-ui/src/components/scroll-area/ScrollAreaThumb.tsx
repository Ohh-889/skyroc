import { cn } from '@skyroc/utils';
import { Thumb } from 'radix-ui/scroll-area';
import type { ComponentRef, RefAttributes } from 'react';

import { scrollAreaVariants } from './scroll-area-variants';
import type { ScrollAreaThumbProps } from './types';

const ScrollAreaThumb = (props: ScrollAreaThumbProps & RefAttributes<ComponentRef<typeof Thumb>>) => {
  const { className, ref, ...rest } = props;

  const { thumb } = scrollAreaVariants();

  const mergedCls = cn(thumb(), className);

  return (
    <Thumb
      className={mergedCls}
      data-slot="scroll-area-thumb"
      {...rest}
      ref={ref}
    />
  );
};

ScrollAreaThumb.displayName = 'ScrollAreaThumb';

export default ScrollAreaThumb;
