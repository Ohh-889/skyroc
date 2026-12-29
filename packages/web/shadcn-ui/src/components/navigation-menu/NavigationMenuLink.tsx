import { cn } from '@skyroc/utils';
import { withClassName } from '@skyroc/utils/web';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'radix-ui/navigation-menu';
import { isValidElement } from 'react';
import { navigationMenuVariants } from './navigation-menu';
import type { NavigationMenuLinkProps } from './types';

const preventDefault = (event: Pick<Event, 'preventDefault'>) => event.preventDefault();

const NavigationMenuLink = (props: NavigationMenuLinkProps) => {
  const {
    children,
    className,
    classNames,
    component: Component = 'a',
    disabled,
    leading,
    size,
    trailing,
    ...rest
  } = props;

  const { itemIcon, link, linkIcon } = navigationMenuVariants({ size });

  const mergedCls = {
    cls: cn(link(), className || classNames?.link),
    icon: cn(itemIcon(), classNames?.itemIcon),
    linkIcon: cn(linkIcon(), classNames?.linkIcon)
  };

  return (
    <Link
      asChild
      className={mergedCls.cls}
      data-disabled={disabled ? '' : undefined}
      data-slot="navigation-menu-link"
      {...rest}
      {...(disabled
        ? {
            'aria-disabled': true,
            // Block navigation (including middle click) and keep the panel open
            // 阻止跳转（包括中键点击），并保持面板展开
            onAuxClick: preventDefault,
            onClick: preventDefault,
            onSelect: preventDefault,
            tabIndex: -1
          }
        : null)}
    >
      <Component>
        {isValidElement(leading) ? withClassName(leading, mergedCls.icon) : leading}

        <span data-slot="navigation-menu-link-label">{children}</span>

        {trailing || <ArrowUpRight className={mergedCls.linkIcon} />}
      </Component>
    </Link>
  );
};

export default NavigationMenuLink;
