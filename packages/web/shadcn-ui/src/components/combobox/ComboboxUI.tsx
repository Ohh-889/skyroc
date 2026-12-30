'use client';

import { cn } from '@skyroc/utils';
import { composeEventHandlers, useControllableState } from 'radix-ui/internal';
import { Portal, Root } from 'radix-ui/popover';
import type { RefAttributes } from 'react';
import { useState } from 'react';
import { CommandEmpty, CommandInput, CommandList, CommandRoot } from '../command';
import { PopoverContent } from '../popover';
import ComboboxOption from './ComboboxOption';
import ComboboxTrigger from './ComboboxTrigger';
import { findOption, isGroup } from './shared';
import type { ComboboxProps } from './types';

const ComboboxUI = (props: ComboboxProps & RefAttributes<HTMLButtonElement>) => {
  const {
    classNames,
    contentProps,
    defaultOpen,
    defaultValue,
    empty = 'No results.',
    items,
    onBlur,
    onKeyDown,
    onOpenChange,
    onValueChange,
    open: openProp,
    placeholder = 'Select...',
    ref,
    searchPlaceholder = 'Search...',
    size,
    value: valueProp,
    ...rest
  } = props;

  // Focus returns to the trigger on close, and browsers may treat it as :focus-visible even after a pointer selection.
  // 关闭后焦点会还给触发器，即使是鼠标选中，浏览器也可能将回焦判为 :focus-visible。
  const [pointerFocus, setPointerFocus] = useState(false);

  const [open, setOpen] = useControllableState({
    caller: 'combobox-open',
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
    prop: openProp
  });

  const [value, setValue] = useControllableState({
    caller: 'combobox',
    defaultProp: defaultValue ?? '',
    onChange: onValueChange,
    prop: valueProp
  });

  function handleSelect(next: string) {
    setValue(next === value ? '' : next);
    setOpen(false);
  }

  function handlePointerClose() {
    setPointerFocus(true);
  }

  function resetPointerFocus() {
    setPointerFocus(false);
  }

  return (
    <Root
      open={open}
      onOpenChange={setOpen}
    >
      <ComboboxTrigger
        {...rest}
        classNames={classNames}
        data-pointer-focus={pointerFocus ? '' : undefined}
        placeholder={placeholder}
        ref={ref}
        selected={findOption(items, value)}
        size={size}
        onBlur={composeEventHandlers(onBlur, resetPointerFocus)}
        onKeyDown={composeEventHandlers(onKeyDown, resetPointerFocus)}
      />

      <Portal>
        <PopoverContent
          align="start"
          size={size}
          {...contentProps}
          className={cn('w-[var(--radix-popover-trigger-width)] p-0', classNames?.content, contentProps?.className)}
          onKeyDownCapture={composeEventHandlers(contentProps?.onKeyDownCapture, resetPointerFocus)}
          onPointerDownOutside={composeEventHandlers(contentProps?.onPointerDownOutside, handlePointerClose)}
          onPointerUpCapture={composeEventHandlers(contentProps?.onPointerUpCapture, handlePointerClose)}
        >
          <CommandRoot size={size}>
            <CommandInput
              classNames={classNames}
              placeholder={searchPlaceholder}
              size={size}
            />

            <CommandList
              className={classNames?.list}
              size={size}
            >
              <CommandEmpty
                className={classNames?.empty}
                size={size}
              >
                {empty}
              </CommandEmpty>

              {items.map((item, index) => (
                <ComboboxOption
                  classNames={classNames}
                  item={item}
                  key={isGroup(item) ? String(index) : item.value}
                  size={size}
                  value={value}
                  onSelect={handleSelect}
                />
              ))}
            </CommandList>
          </CommandRoot>
        </PopoverContent>
      </Portal>
    </Root>
  );
};

ComboboxUI.displayName = 'ComboboxUI';

export default ComboboxUI;
