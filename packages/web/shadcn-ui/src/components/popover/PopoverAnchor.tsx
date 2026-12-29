import { cn } from '@skyroc/utils';
import { Anchor } from 'radix-ui/popover';
import { popoverVariants } from './popover-variants';
import type { PopoverAnchorProps } from './types';

const PopoverAnchor = (props: PopoverAnchorProps) => {
  const { className, ...rest } = props;

  const { anchor } = popoverVariants();

  const mergedCls = cn(anchor(), className);

  return (
    <Anchor
      className={mergedCls}
      data-slot="popover-anchor"
      {...rest}
    />
  );
};

export default PopoverAnchor;
