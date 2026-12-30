'use client';

import MenubarUI from '../../components/menubar/MenubarUI';
import type { MenubarProps } from '../../components/menubar/types';
import { useComponentConfig } from '../config-provider/context';

const Menubar = (props: MenubarProps) => {
  const config = useComponentConfig('menubar');

  const mergedProps = {
    ...config,
    ...props
  };

  return <MenubarUI {...mergedProps} />;
};

Menubar.displayName = 'Menubar';

export default Menubar;
