import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/tabs';
import type { ComponentRef, RefAttributes } from 'react';
import { tabsVariants } from './tabs-variants';
import type { TabsRootProps } from './types';

const TabRoot = (props: TabsRootProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, fill, orientation, ref, size, ...rest } = props;

  const { root } = tabsVariants({ fill, orientation, size });

  const mergedCls = cn(root(), className);

  return (
    <Root
      className={mergedCls}
      data-slot="tabs"
      orientation={orientation}
      {...rest}
      ref={ref}
    />
  );
};

TabRoot.displayName = 'TabRoot';

export default TabRoot;
