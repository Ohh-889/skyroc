import { RadioGroup } from 'radix-ui/menubar';
import type { ComponentRef, RefAttributes } from 'react';
import MenuRadioGroup from '../menu/MenuRadioGroup';
import MenubarLabel from './MenubarLabel';
import MenubarRadioItem from './MenubarRadioItem';
import MenubarSeparator from './MenubarSeparator';
import type { MenubarRadioGroupProps } from './types';

const MenubarRadioGroup = (props: MenubarRadioGroupProps & RefAttributes<ComponentRef<typeof RadioGroup>>) => {
  return (
    <MenuRadioGroup
      component={MenubarRadioItem}
      groupComponent={RadioGroup}
      labelComponent={MenubarLabel}
      separatorComponent={MenubarSeparator}
      {...props}
    />
  );
};

MenubarRadioGroup.displayName = 'MenubarRadioGroup';

export default MenubarRadioGroup;
