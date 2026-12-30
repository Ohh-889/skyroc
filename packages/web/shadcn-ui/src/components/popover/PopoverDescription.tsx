import { cn } from '@skyroc/utils';
import { Description } from 'radix-ui/popover';
import { popoverVariants } from './popover-variants';
import type { PopoverDescriptionProps } from './types';

const PopoverDescription = (props: PopoverDescriptionProps) => {
  const { className, ref, size, ...rest } = props;

  const { description } = popoverVariants({ size });

  const mergedCls = cn(description(), className);

  return (
    <Description
      {...rest}
      className={mergedCls}
      data-slot="popover-description"
      ref={ref}
    />
  );
};

PopoverDescription.displayName = 'PopoverDescription';

export default PopoverDescription;
