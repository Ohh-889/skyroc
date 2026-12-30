import { cn } from '@skyroc/utils';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef, RefAttributes } from 'react';
import { menuVariants } from './menu-variants';
import type { MenuSeparatorProps } from './types';

const { Separator: _Separator } = Menu;

const MenuSeparator = (props: MenuSeparatorProps & RefAttributes<ComponentRef<typeof _Separator>>) => {
  const { className, component: Separator = _Separator, ref, size, ...rest } = props;

  const { separator } = menuVariants({ size });

  const mergedCls = cn(separator(), className);

  return (
    <Separator
      className={mergedCls}
      ref={ref}
      {...rest}
    />
  );
};

MenuSeparator.displayName = 'MenuSeparator';

export default MenuSeparator;
