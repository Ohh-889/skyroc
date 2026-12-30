'use client';

import { RadioGroup } from 'radix-ui/dropdown-menu';
import type { ComponentRef, RefAttributes } from 'react';
import MenuRadioGroup from '../menu/MenuRadioGroup';
import DropdownMenuLabel from './DropdownMenuLabel';
import DropdownMenuRadioItem from './DropdownMenuRadioItem';
import DropdownMenuSeparator from './DropdownMenuSeparator';
import type { DropdownMenuRadioGroupProps } from './types';

const DropdownMenuRadioGroup = (
  props: DropdownMenuRadioGroupProps & RefAttributes<ComponentRef<typeof RadioGroup>>
) => {
  return (
    <MenuRadioGroup
      component={DropdownMenuRadioItem}
      groupComponent={RadioGroup}
      labelComponent={DropdownMenuLabel}
      separatorComponent={DropdownMenuSeparator}
      {...props}
    />
  );
};

DropdownMenuRadioGroup.displayName = 'DropdownMenuRadioGroup';

export default DropdownMenuRadioGroup;
