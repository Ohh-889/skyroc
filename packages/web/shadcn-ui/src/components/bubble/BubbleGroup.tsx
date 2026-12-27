import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { bubbleVariants } from './bubble-variants';
import BubbleUI from './BubbleUI';
import type { BubbleGroupProps } from './types';

const BubbleGroup = forwardRef<HTMLDivElement, BubbleGroupProps>((props, ref) => {
  const { children, className, items, ...rest } = props;

  const { group } = bubbleVariants();

  const mergedCls = cn(group(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="bubble-group"
      ref={ref}
    >
      {items?.map(({ key, ...item }, index) => (
        <BubbleUI
          key={key ?? index}
          {...item}
        />
      ))}

      {children}
    </div>
  );
});

BubbleGroup.displayName = 'BubbleGroup';

export default BubbleGroup;
