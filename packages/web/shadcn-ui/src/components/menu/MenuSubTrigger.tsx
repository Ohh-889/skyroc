import { cn } from '@skyroc/utils';
import { withClassName } from '@skyroc/utils/web';
import { ChevronRight } from 'lucide-react';
import { Menu } from 'radix-ui/internal';
import type { ComponentRef, RefAttributes } from 'react';
import { isValidElement } from 'react';
import { menuVariants } from './menu-variants';
import type { MenuSubTriggerProps } from './types';

const { SubTrigger: _SubTrigger } = Menu;

const MenuSubTrigger = (props: MenuSubTriggerProps & RefAttributes<ComponentRef<typeof _SubTrigger>>) => {
  const {
    children,
    className,
    classNames,
    component: SubTrigger = _SubTrigger,
    leading,
    ref,
    size,
    trailing,
    triggerIcon,
    ...rest
  } = props;

  const { itemIcon, subTrigger, subTriggerIcon } = menuVariants({ size });

  const mergedCls = cn(subTrigger(), className || classNames?.subTrigger);

  const mergedTrailingIconCls = cn(subTriggerIcon(), 'rtl:rotate-180', classNames?.subTriggerIcon);

  return (
    <SubTrigger
      className={mergedCls}
      ref={ref}
      {...rest}
    >
      {isValidElement(leading) ? withClassName(leading, itemIcon()) : leading}
      {children}
      {trailing}
      {triggerIcon || <ChevronRight className={mergedTrailingIconCls} />}
    </SubTrigger>
  );
};

MenuSubTrigger.displayName = 'MenuSubTrigger';

export default MenuSubTrigger;
