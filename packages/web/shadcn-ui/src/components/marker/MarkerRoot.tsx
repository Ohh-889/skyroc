'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { forwardRef } from 'react';
import { markerVariants } from './marker-variants';
import type { MarkerRootProps } from './types';

const MarkerRoot = forwardRef<HTMLDivElement, MarkerRootProps>((props, ref) => {
  const { asChild, className, size, variant = 'default', ...rest } = props;

  const Comp = asChild ? Slot : 'div';

  const { root } = markerVariants({ size, variant });

  const mergedCls = cn(root(), className);

  return (
    <Comp
      {...rest}
      className={mergedCls}
      data-slot="marker-root"
      data-variant={variant}
      ref={ref}
    />
  );
});

MarkerRoot.displayName = 'MarkerRoot';

export default MarkerRoot;
