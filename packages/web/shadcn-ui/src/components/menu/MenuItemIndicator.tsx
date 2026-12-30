import { cn } from '@skyroc/utils';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef, RefAttributes } from 'react';
import { menuVariants } from './menu-variants';
import type { MenuItemIndicatorProps } from './types';

const { ItemIndicator: _ItemIndicator } = Menu;

const MenuItemIndicator = (props: MenuItemIndicatorProps & RefAttributes<ComponentRef<typeof _ItemIndicator>>) => {
  const { className, component: ItemIndicator = _ItemIndicator, ref, size, ...rest } = props;

  const { itemIndicator } = menuVariants({ size });

  const mergedCls = cn(itemIndicator(), className);

  return (
    <ItemIndicator
      className={mergedCls}
      ref={ref}
      {...rest}
    />
  );
};

MenuItemIndicator.displayName = 'MenuItemIndicator';

export default MenuItemIndicator;
