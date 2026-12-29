import { cn } from '@skyroc/utils';
import { Menu } from 'radix-ui/menubar';
import MenubarContent from './MenubarContent';
import MenubarTrigger from './MenubarTrigger';
import type { MenubarMenuComposedProps } from './types';

/**
 * MenubarMenuComposed - Composed menu with built-in trigger and content Used internally by MenubarUI for data-driven
 * rendering
 */
const MenubarMenuComposed = (props: MenubarMenuComposedProps) => {
  const { children, className, classNames, contentProps, size, trigger, value, ...rest } = props;

  const mergedCls = cn(className, classNames?.content);

  return (
    <Menu value={value}>
      <MenubarTrigger
        {...rest}
        classNames={classNames}
        size={size}
      >
        {trigger}
      </MenubarTrigger>

      <MenubarContent
        {...contentProps}
        className={mergedCls}
        size={size}
      >
        {children}
      </MenubarContent>
    </Menu>
  );
};

MenubarMenuComposed.displayName = 'MenubarMenuComposed';

export default MenubarMenuComposed;
