import { cn } from '@skyroc/utils';
import { withClassName } from '@skyroc/utils/web';
import { CircleSmall } from 'lucide-react';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef, RefAttributes } from 'react';
import { isValidElement } from 'react';
import MenuShortcut from '../menu/MenuShortcut';
import { menuVariants } from './menu-variants';
import MenuItemIndicator from './MenuItemIndicator';
import type { MenuRadioItemProps } from './types';

const { RadioItem: _RadioItem } = Menu;

const MenuRadioItem = (props: MenuRadioItemProps & RefAttributes<ComponentRef<typeof _RadioItem>>) => {
  const {
    children,
    className,
    classNames,
    component: RadioItem = _RadioItem,
    indicatorComponent: IndicatorComponent = MenuItemIndicator,
    indicatorIcon,
    leading,
    ref,
    shortcut,
    size,
    trailing,
    ...rest
  } = props;

  const { itemIcon, radioIndicatorIcon, radioItem } = menuVariants({ size });

  const mergedCls = cn(radioItem(), className || classNames?.item);

  const mergedIndicatorCls = cn(radioIndicatorIcon(), classNames?.radioIndicatorIcon);

  return (
    <RadioItem
      className={mergedCls}
      ref={ref}
      {...rest}
    >
      <IndicatorComponent
        className={classNames?.itemIndicator}
        size={size}
      >
        {indicatorIcon || <CircleSmall className={mergedIndicatorCls} />}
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
    </RadioItem>
  );
};

MenuRadioItem.displayName = 'MenuRadioItem';

export default MenuRadioItem;
