import { cn } from '@skyroc/utils';
import { Item } from 'radix-ui/navigation-menu';
import { navigationMenuVariants } from './navigation-menu';
import type { NavigationMenuItemProps } from './types';

const NavigationMenuItem = (props: NavigationMenuItemProps) => {
  const { className, ...rest } = props;

  const { item } = navigationMenuVariants();

  const mergedCls = cn(item(), className);

  return (
    <Item
      className={mergedCls}
      data-slot="navigation-menu-item"
      {...rest}
    />
  );
};

export default NavigationMenuItem;
