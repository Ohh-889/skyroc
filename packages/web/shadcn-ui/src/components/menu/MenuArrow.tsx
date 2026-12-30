import { cn } from '@skyroc/utils';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef, RefAttributes } from 'react';
import { menuVariants } from './menu-variants';
import type { MenuArrowProps } from './types';

const { Arrow: _Arrow } = Menu;

const MenuArrow = (props: MenuArrowProps & RefAttributes<ComponentRef<typeof _Arrow>>) => {
  const { className, component: Arrow = _Arrow, ref, ...rest } = props;

  const { arrow } = menuVariants();

  const mergedCls = cn(arrow(), className);

  return (
    <Arrow
      className={mergedCls}
      ref={ref}
      {...rest}
    />
  );
};

MenuArrow.displayName = 'MenuArrow';

export default MenuArrow;
