import { cn } from '@skyroc/utils';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef, RefAttributes } from 'react';
import { menuVariants } from './menu-variants';
import MenuArrow from './MenuArrow';
import type { MenuContentProps } from './types';

const { Content: _Content, Portal: _Portal } = Menu;

const MenuContent = (props: MenuContentProps & RefAttributes<ComponentRef<typeof _Content>>) => {
  const {
    arrowClass,
    arrowComponent: Arrow,
    children,
    className,
    component: Content = _Content,
    portalComponent: Portal = _Portal,
    ref,
    showArrow,
    size,
    ...rest
  } = props;

  const { content } = menuVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <Portal>
      <Content
        className={mergedCls}
        ref={ref}
        {...rest}
      >
        {children}

        {showArrow ? (
          <MenuArrow
            className={arrowClass}
            component={Arrow}
          />
        ) : null}
      </Content>
    </Portal>
  );
};

MenuContent.displayName = 'MenuContent';

export default MenuContent;
