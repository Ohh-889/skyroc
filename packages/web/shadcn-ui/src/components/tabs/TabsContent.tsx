import { cn } from '@skyroc/utils';
import { TabsContent as Content } from 'radix-ui/tabs';
import type { ComponentRef, RefAttributes } from 'react';
import { tabsVariants } from './tabs-variants';
import type { TabsContentProps } from './types';

const TabsContent = (props: TabsContentProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const { className, orientation, ref, size, ...rest } = props;

  const { content } = tabsVariants({ orientation, size });

  const mergedCls = cn(content(), className);

  return (
    <Content
      className={mergedCls}
      data-slot="tabs-content"
      {...rest}
      ref={ref}
    />
  );
};

TabsContent.displayName = 'TabsContent';

export default TabsContent;
