'use client';

import { useControllableState } from 'radix-ui/internal';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import TabsContent from './TabsContent';
import TabsList from './TabsList';
import Root from './TabsRoot';
import TabsTrigger from './TabsTrigger';
import type { TabsOptionData, TabsProps } from './types';

const TabsUI = forwardRef<ComponentRef<typeof Root>, TabsProps<TabsOptionData>>((props, ref) => {
  const {
    className,
    classNames,
    contentProps,
    defaultValue,
    dir,
    disabled,
    enableIndicator = true,
    forceMountContent,
    items,
    listProps,
    loop,
    onValueChange,
    orientation = 'horizontal',
    renderContent,
    renderTrigger,
    shape = 'square',
    size,
    triggerProps,
    type,
    value: valueProp,
    ...rest
  } = props;

  // Own the selection here so render functions get the right `active` flag in uncontrolled mode too.
  // 在这里持有选中值，让非受控模式下的渲染函数也能拿到正确的 `active`。
  const [value, setValue] = useControllableState({
    defaultProp: defaultValue ?? '',
    onChange: onValueChange,
    prop: valueProp
  });

  return (
    <Root
      className={[classNames?.root, className]}
      dir={dir}
      orientation={orientation}
      ref={ref}
      size={size}
      value={value}
      onValueChange={setValue}
      {...rest}
    >
      <TabsList
        className={classNames?.list}
        dir={dir}
        enableIndicator={enableIndicator}
        loop={loop}
        orientation={orientation}
        shape={shape}
        size={size}
        type={type}
        value={value}
        classNames={{
          indicator: classNames?.indicator,
          indicatorRoot: classNames?.indicatorRoot
        }}
        {...listProps}
      >
        {items.map(item => (
          <TabsTrigger
            className={classNames?.trigger}
            dir={dir}
            disabled={disabled || item.disabled}
            enableIndicator={enableIndicator}
            key={item.value}
            size={size}
            type={type}
            value={item.value}
            {...triggerProps}
          >
            {renderTrigger ? renderTrigger({ active: item.value === value, item }) : item.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {items.map(item => (
        <TabsContent
          className={classNames?.content}
          dir={dir}
          forceMount={forceMountContent}
          key={item.value}
          orientation={orientation}
          size={size}
          value={item.value}
          {...contentProps}
        >
          {renderContent ? renderContent({ active: item.value === value, item }) : item.children}
        </TabsContent>
      ))}
    </Root>
  );
});

TabsUI.displayName = 'TabsUI';

export default TabsUI;
