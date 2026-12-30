import { Group } from 'radix-ui/menubar';
import type { ComponentRef, RefAttributes } from 'react';
import type { MenubarGroupProps } from './types';

const MenubarGroup = (props: MenubarGroupProps & RefAttributes<ComponentRef<typeof Group>>) => {
  return <Group {...props} />;
};

MenubarGroup.displayName = 'MenubarGroup';

export default MenubarGroup;
