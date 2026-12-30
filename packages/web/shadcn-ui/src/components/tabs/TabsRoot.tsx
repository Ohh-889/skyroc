import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/tabs';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { tabsVariants } from './tabs-variants';
import type { TabsRootProps } from './types';

const TabRoot = forwardRef<ComponentRef<typeof Root>, TabsRootProps>((props, ref) => {
  const { className, fill, orientation, size, ...rest } = props;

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
});

TabRoot.displayName = 'TabRoot';

export default TabRoot;
