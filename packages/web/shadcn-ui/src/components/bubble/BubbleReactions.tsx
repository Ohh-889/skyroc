import { cn } from '@skyroc/utils';
import { bubbleVariants } from './bubble-variants';
import type { BubbleReactionsProps } from './types';

const BubbleReactions = (props: BubbleReactionsProps) => {
  const { align = 'end', className, ref, side = 'bottom', size, ...rest } = props;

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
};

BubbleReactions.displayName = 'BubbleReactions';

export default BubbleReactions;
