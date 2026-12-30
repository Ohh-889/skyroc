'use client';

import { composeEventHandlers } from 'radix-ui/internal';
import { Root } from 'radix-ui/select';
import type { ComponentRef, RefAttributes } from 'react';
import { useState } from 'react';
import SelectContent from './SelectContent';
import SelectOption from './SelectOption';
import SelectTrigger from './SelectTrigger';
import type { SelectProps } from './types';

const SelectUI = (props: SelectProps & RefAttributes<ComponentRef<typeof SelectContent>>) => {
  const {
    'aria-describedby': ariaDescribedby,
    'aria-invalid': ariaInvalid,
    classNames,
    contentProps,
    id,
    indicatorIcon,
    items,
    ref,
    size,
    triggerProps,
    ...rest
  } = props;
  const { classNames: contentClassNames, size: contentSize, ...restContentProps } = contentProps ?? {};
  const { classNames: triggerClassNames, size: triggerSize, ...restTriggerProps } = triggerProps ?? {};

  // Radix 关闭菜单后会将焦点还给触发器，浏览器有时也会将鼠标选中后的回焦判为 :focus-visible。
  const [pointerFocus, setPointerFocus] = useState(false);

  function handlePointerClose() {
    setPointerFocus(true);
  }

  function resetPointerFocus() {
    setPointerFocus(false);
  }

  return (
    <Root
      data-slot="select-root"
      {...rest}
    >
      <SelectTrigger
        aria-describedby={ariaDescribedby}
        aria-invalid={ariaInvalid}
        classNames={{
          selectedValue: classNames?.selectedValue,
          trigger: classNames?.trigger,
          triggerIcon: classNames?.triggerIcon,
          ...triggerClassNames
        }}
        id={id}
        size={triggerSize || size}
        {...restTriggerProps}
        data-pointer-focus={pointerFocus ? '' : undefined}
        onBlur={composeEventHandlers(triggerProps?.onBlur, resetPointerFocus)}
        onKeyDown={composeEventHandlers(triggerProps?.onKeyDown, resetPointerFocus)}
      />

      <SelectContent
        classNames={{
          content: classNames?.content,
          scrollDownButton: classNames?.scrollDownButton,
          scrollUpButton: classNames?.scrollUpButton,
          viewport: classNames?.viewport,
          ...contentClassNames
        }}
        ref={ref}
        size={contentSize || size}
        {...restContentProps}
        onKeyDownCapture={composeEventHandlers(contentProps?.onKeyDownCapture, resetPointerFocus)}
        onPointerDownOutside={composeEventHandlers(contentProps?.onPointerDownOutside, handlePointerClose)}
        onPointerUpCapture={composeEventHandlers(contentProps?.onPointerUpCapture, handlePointerClose)}
      >
        {items.map((item, index) => (
          <SelectOption
            classNames={classNames}
            indicatorIcon={indicatorIcon}
            item={item}
            key={String(index)}
            size={size}
          />
        ))}
      </SelectContent>
    </Root>
  );
};

SelectUI.displayName = 'SelectUI';

export default SelectUI;
