import { cn } from '@skyroc/utils';
import { Trigger } from 'radix-ui/tabs';
import type { ComponentRef, RefAttributes } from 'react';
import { tabsVariants } from './tabs-variants';
import type { TabsTriggerProps } from './types';

const TabsTrigger = (props: TabsTriggerProps & RefAttributes<ComponentRef<typeof Trigger>>) => {
  const { className, enableIndicator = true, ref, size, type, ...rest } = props;

  const { trigger } = tabsVariants({ enableIndicator, size, type });

  const mergedCls = cn(trigger(), className);

  return (
    <Trigger
      className={mergedCls}
      data-slot="tabs-trigger"
      {...rest}
      ref={ref}
    />
  );
};

TabsTrigger.displayName = 'TabsTrigger';

export default TabsTrigger;
