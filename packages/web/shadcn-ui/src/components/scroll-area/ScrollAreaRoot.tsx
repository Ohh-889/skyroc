import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/scroll-area';
import type { ComponentRef, RefAttributes } from 'react';

import { scrollAreaVariants } from './scroll-area-variants';
import type { ScrollAreaRootProps } from './types';

const ScrollAreaRoot = (props: ScrollAreaRootProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, ref, ...rest } = props;

  const { root } = scrollAreaVariants();

  const mergedCls = cn(root(), className);

  return (
    <Root
      className={mergedCls}
      data-slot="scroll-area-root"
      {...rest}
      ref={ref}
    />
  );
};

ScrollAreaRoot.displayName = 'ScrollAreaRoot';

export default ScrollAreaRoot;
