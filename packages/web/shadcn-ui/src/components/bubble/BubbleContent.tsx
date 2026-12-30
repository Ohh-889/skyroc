'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { bubbleVariants } from './bubble-variants';
import type { BubbleContentProps } from './types';

const BubbleContent = (props: BubbleContentProps) => {
  const { asChild, className, ref, size, ...rest } = props;

  const Comp = asChild ? Slot : 'div';

  const { content } = bubbleVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <Comp
      {...rest}
      className={mergedCls}
      data-slot="bubble-content"
      ref={ref}
    />
  );
};

BubbleContent.displayName = 'BubbleContent';

export default BubbleContent;
