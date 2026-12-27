'use client';

import { Root, Trigger } from 'radix-ui/context-menu';
import ContextMenuCheckboxGroup from './ContextMenuCheckboxGroup';
import ContextMenuContent from './ContextMenuContent';
import ContextMenuOption from './ContextMenuOption';
import ContextMenuRadioGroup from './ContextMenuRadioGroup';
import type { ContextMenuOptionData, ContextMenuProps } from './types';

const isCheckboxMenu = (item: ContextMenuOptionData): item is Extract<ContextMenuOptionData, { type: 'checkbox' }> => {
  return item.type === 'checkbox';
};

const isRadioMenu = (item: ContextMenuOptionData): item is Extract<ContextMenuOptionData, { type: 'radio' }> => {
  return item.type === 'radio';
};

const ContextMenuUI = (props: ContextMenuProps) => {
  const { children, className, classNames, contentProps, dir, items, modal, onOpenChange, size } = props;

  return (
    <Root
      dir={dir}
      modal={modal}
      onOpenChange={onOpenChange}
    >
      <Trigger asChild>{children}</Trigger>

      <ContextMenuContent
        arrowClass={classNames?.arrow}
        className={className || classNames?.content}
        size={size}
        {...contentProps}
      >
        {items.map((item, index) => {
          // Checkbox menu
          if (isCheckboxMenu(item)) {
            const { checks, children: checkboxItems, onChecksChange, type: _type, ...checkboxRest } = item;
            return (
              <ContextMenuCheckboxGroup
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
              <ContextMenuRadioGroup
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
            <ContextMenuOption
              classNames={classNames}
              item={item}
              key={String(index)}
              size={size}
            />
          );
        })}
      </ContextMenuContent>
    </Root>
  );
};

ContextMenuUI.displayName = 'ContextMenuUI';

export default ContextMenuUI;
