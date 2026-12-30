import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/separator';
import type { RefAttributes } from 'react';
import { dividerVariants } from './divider-variants';
import type { DividerRootProps } from './types';

const DividerRoot = (props: DividerRootProps & RefAttributes<HTMLDivElement>) => {
  const { border, className, orientation, ref, ...rest } = props;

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
};

DividerRoot.displayName = 'DividerRoot';

export default DividerRoot;
