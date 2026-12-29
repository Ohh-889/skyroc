import { cn } from '@skyroc/utils';
import { Corner } from 'radix-ui/scroll-area';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';

import { scrollAreaVariants } from './scroll-area-variants';
import type { ScrollAreaCornerProps } from './types';

const ScrollAreaCorner = forwardRef<ComponentRef<typeof Corner>, ScrollAreaCornerProps>((props, ref) => {
  const { className, ...rest } = props;

  const { corner } = scrollAreaVariants();

  const mergedCls = cn(corner(), className);

  return (
    <Corner
      className={mergedCls}
      data-slot="scroll-area-corner"
      {...rest}
      ref={ref}
    />
  );
});

ScrollAreaCorner.displayName = 'ScrollAreaCorner';

export default ScrollAreaCorner;
