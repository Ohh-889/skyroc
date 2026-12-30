import { cn } from '@skyroc/utils';
import { bubbleVariants } from './bubble-variants';
import BubbleUI from './BubbleUI';
import type { BubbleGroupProps } from './types';

const BubbleGroup = (props: BubbleGroupProps) => {
  const { children, className, items, ref, ...rest } = props;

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
};

BubbleGroup.displayName = 'BubbleGroup';

export default BubbleGroup;
