import { cn } from '@skyroc/utils';
import { withClassName } from '@skyroc/utils/web';
import { Check } from 'lucide-react';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef, RefAttributes } from 'react';
import { isValidElement } from 'react';
import MenuShortcut from '../menu/MenuShortcut';
import { menuVariants } from './menu-variants';
import MenuItemIndicator from './MenuItemIndicator';
import type { MenuCheckboxItemProps } from './types';

const { CheckboxItem: _CheckboxItem } = Menu;

const MenuCheckboxItem = (props: MenuCheckboxItemProps & RefAttributes<ComponentRef<typeof _CheckboxItem>>) => {
  const {
    children,
    className,
    classNames,
    component: CheckboxItem = _CheckboxItem,
    indicatorComponent: IndicatorComponent = MenuItemIndicator,
    indicatorIcon,
    leading,
    ref,
    shortcut,
    size,
    trailing,
    ...rest
  } = props;

  const { checkboxItem, itemIcon } = menuVariants({ size });

  const mergedCls = cn(checkboxItem(), className || classNames?.item);

  return (
    <CheckboxItem
      className={mergedCls}
      ref={ref}
      {...rest}
    >
      <IndicatorComponent
        className={classNames?.itemIndicator}
        size={size}
      >
        {indicatorIcon || <Check />}
      </IndicatorComponent>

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
    </CheckboxItem>
  );
};

MenuCheckboxItem.displayName = 'MenuCheckboxItem';

export default MenuCheckboxItem;
