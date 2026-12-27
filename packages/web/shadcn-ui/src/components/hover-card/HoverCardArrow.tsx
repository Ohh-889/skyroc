import { cn } from '@skyroc/utils';
import { Arrow } from 'radix-ui/hover-card';
import { hoverCardVariants } from './hover-card-variants';
import type { HoverCardArrowProps } from './types';

const HoverCardArrow = (props: HoverCardArrowProps) => {
  const { className, size, ...rest } = props;

  const { arrow } = hoverCardVariants({ size });

  const mergedCls = cn(arrow(), className);

  return (
    <Arrow
      {...rest}
      className={mergedCls}
      data-slot="hover-card-arrow"
    />
  );
};

export default HoverCardArrow;
