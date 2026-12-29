import { cn } from '@skyroc/utils';
import { Thumb } from 'radix-ui/scroll-area';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';

import { scrollAreaVariants } from './scroll-area-variants';
import type { ScrollAreaThumbProps } from './types';

const ScrollAreaThumb = forwardRef<ComponentRef<typeof Thumb>, ScrollAreaThumbProps>((props, ref) => {
  const { className, ...rest } = props;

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
});

ScrollAreaThumb.displayName = 'ScrollAreaThumb';

export default ScrollAreaThumb;
