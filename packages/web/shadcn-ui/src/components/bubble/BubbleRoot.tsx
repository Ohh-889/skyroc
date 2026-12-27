import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { bubbleVariants } from './bubble-variants';
import type { BubbleRootProps } from './types';

const BubbleRoot = forwardRef<HTMLDivElement, BubbleRootProps>((props, ref) => {
  const { align = 'start', className, variant = 'default', ...rest } = props;

  const { root } = bubbleVariants();

  const mergedCls = cn(root(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-align={align}
      data-slot="bubble-root"
      data-variant={variant}
      ref={ref}
    />
  );
});

BubbleRoot.displayName = 'BubbleRoot';

export default BubbleRoot;
