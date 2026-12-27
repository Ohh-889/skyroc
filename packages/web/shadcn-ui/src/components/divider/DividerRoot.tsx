import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/separator';
import React from 'react';
import { dividerVariants } from './divider-variants';
import type { DividerRootProps } from './types';

const DividerRoot = React.forwardRef<HTMLDivElement, DividerRootProps>((props, ref) => {
  const { border, className, orientation, ...rest } = props;

  const { root } = dividerVariants({ border, orientation });

  const mergedCls = cn(root(), className);

  return (
    <Root
      className={mergedCls}
      data-slot="divider-root"
      orientation={orientation}
      {...rest}
      ref={ref}
    />
  );
});

DividerRoot.displayName = 'DividerRoot';

export default DividerRoot;
