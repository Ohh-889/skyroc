import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/collapsible';
import type { ComponentRef, RefAttributes } from 'react';
import { collapsibleVariants } from './collapsible-variants';
import type { CollapsibleRootProps } from './types';

const CollapsibleRoot = (props: CollapsibleRootProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, ref, size, ...rest } = props;

  const { root } = collapsibleVariants({ size });

  const mergedCls = cn(root(), className);

  return (
    <Root
      className={mergedCls}
      data-slot="collapsible-root"
      ref={ref}
      {...rest}
    />
  );
};

CollapsibleRoot.displayName = 'CollapsibleRoot';

export default CollapsibleRoot;
