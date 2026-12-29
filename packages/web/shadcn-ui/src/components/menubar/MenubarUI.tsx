'use client';

import MenubarCheckboxGroup from './MenubarCheckboxGroup';
import MenubarMenuComposed from './MenubarMenuComposed';
import MenubarOption from './MenubarOption';
import MenubarRadioGroup from './MenubarRadioGroup';
import MenubarRoot from './MenubarRoot';
import type { MenubarOptionData, MenubarProps } from './types';

const isCheckboxMenu = (item: MenubarOptionData): item is Extract<MenubarOptionData, { type: 'checkbox' }> => {
  return item.type === 'checkbox';
};

const isRadioMenu = (item: MenubarOptionData): item is Extract<MenubarOptionData, { type: 'radio' }> => {
  return item.type === 'radio';
};

const MenubarUI = (props: MenubarProps) => {
  const { classNames, contentProps, items, size, ...rest } = props;

  return (
    <MenubarRoot
      size={size}
      {...rest}
    >
      {items.map((item, index) => {
        const { label } = item;
        const menuSize = item.size ?? size;

        // Checkbox menu
        if (isCheckboxMenu(item)) {
          const { checks, children, onChecksChange, type: _type, ...checkboxRest } = item;
          return (
            <MenubarMenuComposed
              classNames={classNames}
              contentProps={contentProps}
              key={String(index)}
              size={size}
              {...checkboxRest}
              trigger={label}
            >
              <MenubarCheckboxGroup
                checks={checks}
                classNames={classNames}
                items={children}
                size={menuSize}
                onChecksChange={onChecksChange}
              />
            </MenubarMenuComposed>
          );
        }

        // Radio menu
        if (isRadioMenu(item)) {
          const { children, menuValue, onValueChange, type: _type, value, ...radioRest } = item;
          return (
            <MenubarMenuComposed
              classNames={classNames}
              contentProps={contentProps}
              key={String(index)}
              size={size}
              {...radioRest}
              trigger={label}
              value={menuValue}
            >
              <MenubarRadioGroup
                classNames={classNames}
                items={children}
                size={menuSize}
                value={value}
                onValueChange={onValueChange}
              />
            </MenubarMenuComposed>
          );
        }

        // Normal menu (default)
        const { children, type: _type, ...normalRest } = item;
        return (
          <MenubarMenuComposed
            classNames={classNames}
            contentProps={contentProps}
            key={String(index)}
            size={size}
            {...normalRest}
            trigger={label}
          >
            {Boolean(children) && children.length > 0
              ? children.map((child, childIndex) => {
                  return (
                    <MenubarOption
                      classNames={classNames}
                      item={child}
                      key={String(childIndex)}
                      size={menuSize}
                    />
                  );
                })
              : null}
          </MenubarMenuComposed>
        );
      })}
    </MenubarRoot>
  );
};

MenubarUI.displayName = 'MenubarUI';

export default MenubarUI;
