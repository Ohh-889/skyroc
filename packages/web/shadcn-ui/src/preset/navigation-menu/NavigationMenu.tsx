'use client';

import NavigationMenuUI from '../../components/navigation-menu/NavigationMenuUI';
import type { NavigationMenuProps } from '../../components/navigation-menu/types';
import { useComponentConfig } from '../config-provider/context';

const NavigationMenu = (props: NavigationMenuProps) => {
  const config = useComponentConfig('navigationMenu');

  const mergedProps = {
    ...config,
    ...props
  };

  return <NavigationMenuUI {...mergedProps} />;
};

NavigationMenu.displayName = 'NavigationMenu';

export default NavigationMenu;
