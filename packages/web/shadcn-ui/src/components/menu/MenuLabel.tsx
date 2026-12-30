import { cn } from '@skyroc/utils';
import { withClassName } from '@skyroc/utils/web';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef, RefAttributes } from 'react';
import { isValidElement } from 'react';
import { menuVariants } from './menu-variants';
import type { MenuLabelProps } from './types';

const { Label: _Label } = Menu;

const MenuLabel = (props: MenuLabelProps & RefAttributes<ComponentRef<typeof _Label>>) => {
  const { children, className, classNames, component: Label = _Label, leading, ref, size, trailing, ...rest } = props;

  const { itemIcon, label } = menuVariants({ size });

  const mergedCls = cn(label(), className || classNames?.label);

  return (
    <Label
      className={mergedCls}
      ref={ref}
      {...rest}
    >
      {isValidElement(leading) ? withClassName(leading, itemIcon()) : leading}
      {children}
      {trailing}
    </Label>
  );
};

MenuLabel.displayName = 'MenuLabel';

export default MenuLabel;
