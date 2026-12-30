import { cn } from '@skyroc/utils';
import { withClassName } from '@skyroc/utils/web';
import { Trigger } from 'radix-ui/menubar';
import type { ComponentRef, RefAttributes } from 'react';
import { isValidElement } from 'react';
import { menuVariants } from '../menu/menu-variants';
import MenuShortcut from '../menu/MenuShortcut';
import type { MenubarTriggerProps } from './types';

const MenubarTrigger = (props: MenubarTriggerProps & RefAttributes<ComponentRef<typeof Trigger>>) => {
  const { children, className, classNames, leading, ref, shortcut, size, trailing, ...rest } = props;

  const { item, itemIcon } = menuVariants({ size });

  const mergedCls = cn(item(), className || classNames?.trigger);

  return (
    <Trigger
      className={mergedCls}
      ref={ref}
      {...rest}
    >
      {isValidElement(leading) ? withClassName(leading, itemIcon()) : leading}
      {children}
      {trailing}

      {shortcut ? (
        <MenuShortcut
          className={classNames?.shortcut}
          size={size}
          value={shortcut}
        />
      ) : null}
    </Trigger>
  );
};

MenubarTrigger.displayName = 'MenubarTrigger';

export default MenubarTrigger;
