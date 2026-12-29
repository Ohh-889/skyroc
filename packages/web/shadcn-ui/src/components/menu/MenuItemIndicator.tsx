import { cn } from '@skyroc/utils';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { menuVariants } from './menu-variants';
import type { MenuItemIndicatorProps } from './types';

const { ItemIndicator: _ItemIndicator } = Menu;

const MenuItemIndicator = forwardRef<ComponentRef<typeof _ItemIndicator>, MenuItemIndicatorProps>((props, ref) => {
  const { className, component: ItemIndicator = _ItemIndicator, size, ...rest } = props;

  const { itemIndicator } = menuVariants({ size });

  const mergedCls = cn(itemIndicator(), className);

  return (
    <ItemIndicator
      className={mergedCls}
      ref={ref}
      {...rest}
    />
  );
});

MenuItemIndicator.displayName = 'MenuItemIndicator';

export default MenuItemIndicator;
