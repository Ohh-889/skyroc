'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { markerVariants } from './marker-variants';
import type { MarkerRootProps } from './types';

const MarkerRoot = (props: MarkerRootProps) => {
  const { asChild, className, ref, size, variant = 'default', ...rest } = props;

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
};

MarkerRoot.displayName = 'MarkerRoot';

export default MarkerRoot;
