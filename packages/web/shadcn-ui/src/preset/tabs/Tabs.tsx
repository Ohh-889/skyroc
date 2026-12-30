'use client';

import type { ComponentRef, RefAttributes } from 'react';
import type TabsRoot from '../../components/tabs/TabsRoot';
import TabsUI from '../../components/tabs/TabsUI';
import type { TabsOptionData, TabsProps } from '../../components/tabs/types';
import { useComponentConfig } from '../config-provider/context';

const Tabs = (props: TabsProps<TabsOptionData> & RefAttributes<ComponentRef<typeof TabsRoot>>) => {
  const config = useComponentConfig('tabs');

  const mergedProps = {
    ...config,
    ...props
  };

  return <TabsUI {...mergedProps} />;
};

Tabs.displayName = 'Tabs';

export default Tabs;
