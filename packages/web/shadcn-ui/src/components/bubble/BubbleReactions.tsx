import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { bubbleVariants } from './bubble-variants';
import type { BubbleReactionsProps } from './types';

const BubbleReactions = forwardRef<HTMLDivElement, BubbleReactionsProps>((props, ref) => {
  const { align = 'end', className, side = 'bottom', size, ...rest } = props;

  const { reactions } = bubbleVariants({ reactionsAlign: align, reactionsSide: side, size });

  const mergedCls = cn(reactions(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-align={align}
      data-side={side}
      data-slot="bubble-reactions"
      ref={ref}
    />
  );
});

BubbleReactions.displayName = 'BubbleReactions';

export default BubbleReactions;
