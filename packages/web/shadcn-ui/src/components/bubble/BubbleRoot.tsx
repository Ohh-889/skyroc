import { cn } from '@skyroc/utils';
import { bubbleVariants } from './bubble-variants';
import type { BubbleRootProps } from './types';

const BubbleRoot = (props: BubbleRootProps) => {
  const { align = 'start', className, ref, variant = 'default', ...rest } = props;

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
};

BubbleRoot.displayName = 'BubbleRoot';

export default BubbleRoot;
