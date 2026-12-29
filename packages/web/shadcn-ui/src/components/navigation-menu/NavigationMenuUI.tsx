'use client';

import NavigationMenuChildLink from './NavigationMenuChildLink';
import NavigationMenuChildList from './NavigationMenuChildList';
import NavigationMenuChildListItem from './NavigationMenuChildListItem';
import NavigationMenuContent from './NavigationMenuContent';
import NavigationMenuIndicator from './NavigationMenuIndicator';
import NavigationMenuItem from './NavigationMenuItem';
import NavigationMenuLink from './NavigationMenuLink';
import NavigationMenuList from './NavigationMenuList';
import NavigationMenuRoot from './NavigationMenuRoot';
import NavigationMenuTrigger from './NavigationMenuTrigger';
import NavigationMenuViewport from './NavigationMenuViewport';
import type { NavigationMenuItemOption, NavigationMenuLinkBaseOption, NavigationMenuProps } from './types';

function isLink(item: NavigationMenuItemOption): item is NavigationMenuLinkBaseOption {
  return item.type === 'link' || !item.children;
}

const NavigationMenuUI = (props: NavigationMenuProps) => {
  const {
    childLinkProps,
    childListItemProps,
    childListProps,
    className,
    classNames,
    contentProps,
    itemProps,
    items,
    linkProps,
    listProps,
    showArrow,
    size,
    triggerProps,
    ...rest
  } = props;

  return (
    <NavigationMenuRoot
      className={className || classNames?.root}
      {...rest}
    >
      <NavigationMenuList
        className={classNames?.list}
        size={size}
        {...listProps}
      >
        {items.map((itemOption, index) => {
          const itemKey = String(index);

          if (isLink(itemOption)) {
            const { label, type: _type, ...linkRest } = itemOption;

            return (
              <NavigationMenuItem
                className={classNames?.item}
                key={itemKey}
                {...itemProps}
              >
                <NavigationMenuLink
                  classNames={classNames}
                  size={size}
                  {...linkProps}
                  {...linkRest}
                >
                  {label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            );
          }

          const { children = [], description: _description, label, type: _type, value, ...triggerRest } = itemOption;

          return (
            <NavigationMenuItem
              className={classNames?.item}
              key={itemKey}
              {...itemProps}
              value={value ?? itemProps?.value}
            >
              <NavigationMenuTrigger
                classNames={classNames}
                size={size}
                {...triggerProps}
                {...triggerRest}
              >
                {label}
              </NavigationMenuTrigger>

              <NavigationMenuContent
                className={classNames?.content}
                {...contentProps}
              >
                <NavigationMenuChildList
                  className={classNames?.subList}
                  size={size}
                  {...childListProps}
                >
                  {children.map(({ label: childLabel, ...childRest }, childIndex) => (
                    <NavigationMenuChildListItem
                      className={classNames?.subItem}
                      key={String(childIndex)}
                      {...childListItemProps}
                    >
                      <NavigationMenuChildLink
                        classNames={classNames}
                        size={size}
                        {...childLinkProps}
                        {...childRest}
                      >
                        {childLabel}
                      </NavigationMenuChildLink>
                    </NavigationMenuChildListItem>
                  ))}
                </NavigationMenuChildList>
              </NavigationMenuContent>
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>

      {showArrow ? (
        <NavigationMenuIndicator
          classNames={classNames}
          size={size}
        />
      ) : null}

      <NavigationMenuViewport
        classNames={classNames}
        size={size}
      />
    </NavigationMenuRoot>
  );
};

NavigationMenuUI.displayName = 'NavigationMenuUI';

export default NavigationMenuUI;
