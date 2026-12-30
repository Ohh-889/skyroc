import { cn } from '@skyroc/utils';
import { Content, Portal } from 'radix-ui/menubar';
import type { ComponentRef, RefAttributes } from 'react';
import { menuVariants } from '../menu/menu-variants';
import type { MenubarContentProps } from './types';

const MenubarContent = (props: MenubarContentProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const { align = 'start', alignOffset = -4, children, className, ref, sideOffset = 8, size, ...rest } = props;

  const { content } = menuVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <Portal>
      <Content
        align={align}
        alignOffset={alignOffset}
        className={mergedCls}
        ref={ref}
        sideOffset={sideOffset}
        {...rest}
      >
        {children}
      </Content>
    </Portal>
  );
};

MenubarContent.displayName = 'MenubarContent';

export default MenubarContent;
