import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/navigation-menu';
import type { ComponentRef, RefAttributes } from 'react';
import { navigationMenuVariants } from './navigation-menu';
import type { NavigationMenuRootProps } from './types';

const NavigationMenuRoot = (props: NavigationMenuRootProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, ref, ...rest } = props;

  const { root } = navigationMenuVariants();

  const mergedCls = cn(root(), className);

  return (
    <Root
      className={mergedCls}
      data-slot="navigation-menu-root"
      ref={ref}
      {...rest}
    />
  );
};

NavigationMenuRoot.displayName = 'NavigationMenuRoot';

export default NavigationMenuRoot;
