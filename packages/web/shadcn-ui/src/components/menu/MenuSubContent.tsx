import { cn } from '@skyroc/utils';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef, RefAttributes } from 'react';
import { menuVariants } from './menu-variants';
import type { MenuSubContentProps } from './types';

const { Group: _Group, Portal: _Portal, SubContent: _SubContent } = Menu;

const MenuSubContent = (props: MenuSubContentProps & RefAttributes<ComponentRef<typeof _SubContent>>) => {
  const {
    className,
    component: SubContent = _SubContent,
    groupComponent: Group = _Group,
    portalComponent: Portal = _Portal,
    ref,
    size,
    ...rest
  } = props;

  const { content } = menuVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <Group>
      <Portal>
        <SubContent
          className={mergedCls}
          ref={ref}
          {...rest}
        />
      </Portal>
    </Group>
  );
};

MenuSubContent.displayName = 'MenuSubContent';

export default MenuSubContent;
