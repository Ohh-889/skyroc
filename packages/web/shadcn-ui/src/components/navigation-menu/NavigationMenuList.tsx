import { cn } from '@skyroc/utils';
import { List } from 'radix-ui/navigation-menu';
import { navigationMenuVariants } from './navigation-menu';
import type { NavigationMenuListProps } from './types';

const NavigationMenuList = (props: NavigationMenuListProps) => {
  const { className, size, ...rest } = props;

  const { list } = navigationMenuVariants({ size });

  const mergedCls = cn(list(), className);

  return (
    <List
      {...rest}
      className={mergedCls}
      data-size={size}
      data-slot="navigation-menu-list"
    />
  );
};

export default NavigationMenuList;
