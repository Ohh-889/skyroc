import { RadioGroup } from 'radix-ui/context-menu';
import type { ComponentRef, RefAttributes } from 'react';
import MenuRadioGroup from '../menu/MenuRadioGroup';
import ContextMenuLabel from './ContextMenuLabel';
import ContextMenuRadioItem from './ContextMenuRadioItem';
import ContextMenuSeparator from './ContextMenuSeparator';
import type { ContextMenuRadioGroupProps } from './types';

const ContextMenuRadioGroup = (props: ContextMenuRadioGroupProps & RefAttributes<ComponentRef<typeof RadioGroup>>) => {
  return (
    <MenuRadioGroup
      component={ContextMenuRadioItem}
      groupComponent={RadioGroup}
      labelComponent={ContextMenuLabel}
      separatorComponent={ContextMenuSeparator}
      {...props}
    />
  );
};

ContextMenuRadioGroup.displayName = 'ContextMenuRadioGroup';

export default ContextMenuRadioGroup;
