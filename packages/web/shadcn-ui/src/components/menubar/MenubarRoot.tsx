import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/menubar';
import type { ComponentRef, RefAttributes } from 'react';
import { menubarVariants } from './menubar-variants';
import type { MenubarRootProps } from './types';

const MenubarRoot = (props: MenubarRootProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, ref, size, ...rest } = props;

  const { root } = menubarVariants({ size });

  const mergedCls = cn(root(), className);

  return (
    <Root
      className={mergedCls}
      ref={ref}
      {...rest}
    />
  );
};

MenubarRoot.displayName = 'MenubarRoot';

export default MenubarRoot;
