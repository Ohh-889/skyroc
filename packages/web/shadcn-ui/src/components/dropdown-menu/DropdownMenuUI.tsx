'use client';

import { Root, Trigger } from 'radix-ui/dropdown-menu';
import { composeEventHandlers } from 'radix-ui/internal';
import { useState } from 'react';
import DropdownMenuCheckboxGroup from './DropdownMenuCheckboxGroup';
import DropdownMenuContent from './DropdownMenuContent';
import DropdownMenuOption from './DropdownMenuOption';
import DropdownMenuRadioGroup from './DropdownMenuRadioGroup';
import type { DropdownMenuOptionData, DropdownMenuProps } from './types';

const isCheckboxMenu = (
  item: DropdownMenuOptionData
): item is Extract<DropdownMenuOptionData, { type: 'checkbox' }> => {
  return item.type === 'checkbox';
};

const isRadioMenu = (item: DropdownMenuOptionData): item is Extract<DropdownMenuOptionData, { type: 'radio' }> => {
  return item.type === 'radio';
};

const DropdownMenuUI = (props: DropdownMenuProps) => {
  const { children, className, classNames, contentProps, defaultOpen, dir, items, modal, onOpenChange, open, size } =
    props;

  // Focus returns to the trigger on close, and browsers may treat it as :focus-visible even after a pointer selection.
  // 关闭后焦点会还给触发器，即使是鼠标选中，浏览器也可能将回焦判为 :focus-visible。
  const [pointerFocus, setPointerFocus] = useState(false);

  function handlePointerClose() {
    setPointerFocus(true);
  }

  function resetPointerFocus() {
    setPointerFocus(false);
  }

  return (
    <Root
      defaultOpen={defaultOpen}
      dir={dir}
      modal={modal}
      open={open}
      onOpenChange={onOpenChange}
    >
      <Trigger
        asChild
        data-pointer-focus={pointerFocus ? '' : undefined}
        onBlur={resetPointerFocus}
        onKeyDown={resetPointerFocus}
      >
        {children}
      </Trigger>

      <DropdownMenuContent
        arrowClass={classNames?.arrow}
        className={className || classNames?.content}
        size={size}
        {...contentProps}
        onKeyDownCapture={composeEventHandlers(contentProps?.onKeyDownCapture, resetPointerFocus)}
        onPointerDownOutside={composeEventHandlers(contentProps?.onPointerDownOutside, handlePointerClose)}
        onPointerUpCapture={composeEventHandlers(contentProps?.onPointerUpCapture, handlePointerClose)}
      >
        {items.map((item, index) => {
          // Checkbox menu
          if (isCheckboxMenu(item)) {
            const { checks, children: checkboxItems, onChecksChange, type: _type, ...checkboxRest } = item;
            return (
              <DropdownMenuCheckboxGroup
                checks={checks}
                classNames={classNames}
                items={checkboxItems}
                key={String(index)}
                size={size}
                onChecksChange={onChecksChange}
                {...checkboxRest}
              />
            );
          }

          // Radio menu
          if (isRadioMenu(item)) {
            const { children: radioItems, onValueChange, type: _type, value, ...radioRest } = item;
            return (
              <DropdownMenuRadioGroup
                classNames={classNames}
                items={radioItems}
                key={String(index)}
                size={size}
                value={value}
                onValueChange={onValueChange}
                {...radioRest}
              />
            );
          }

          // Normal menu item
          return (
            <DropdownMenuOption
              classNames={classNames}
              item={item}
              key={String(index)}
              size={size}
            />
          );
        })}
      </DropdownMenuContent>
    </Root>
  );
};

DropdownMenuUI.displayName = 'DropdownMenuUI';

export default DropdownMenuUI;
