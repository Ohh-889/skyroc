import { cn } from '@skyroc/utils';
import { Corner } from 'radix-ui/scroll-area';
import type { ComponentRef, RefAttributes } from 'react';

import { scrollAreaVariants } from './scroll-area-variants';
import type { ScrollAreaCornerProps } from './types';

const ScrollAreaCorner = (props: ScrollAreaCornerProps & RefAttributes<ComponentRef<typeof Corner>>) => {
  const { className, ref, ...rest } = props;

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
};

ScrollAreaCorner.displayName = 'ScrollAreaCorner';

export default ScrollAreaCorner;
