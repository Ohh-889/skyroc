import { RadioGroup } from 'radix-ui/menubar';
import type { ComponentRef, RefAttributes } from 'react';
import type { MenubarRadioGroupPrimitiveProps } from './types';

/** MenubarRadioGroupPrimitive - Simple wrapper for composable usage (shadcn style) */
const MenubarRadioGroupPrimitive = (
  props: MenubarRadioGroupPrimitiveProps & RefAttributes<ComponentRef<typeof RadioGroup>>
) => {
  return <RadioGroup {...props} />;
};

MenubarRadioGroupPrimitive.displayName = 'MenubarRadioGroupPrimitive';

export default MenubarRadioGroupPrimitive;
