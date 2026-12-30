'use client';

import type { Root } from 'radix-ui/tabs';
import type { ComponentRef, RefAttributes } from 'react';
import SegmentList from '../tabs/TabsList';
import SegmentRoot from '../tabs/TabsRoot';
import SegmentTrigger from '../tabs/TabsTrigger';
import type { SegmentOptionData, SegmentProps } from './types';

const Segment = (props: SegmentProps<SegmentOptionData> & RefAttributes<ComponentRef<typeof Root>>) => {
  const {
    className,
    classNames,
    dir,
    disabled,
    enableIndicator = true,
    items,
    listProps,
    loop,
    orientation = 'horizontal',
    ref,
    shape = 'square',
    size,
    triggerProps,
    type,
    value,
    ...rest
  } = props;

  return (
    <SegmentRoot
      className={[classNames?.root, className]}
      data-slot="segment-root"
      dir={dir}
      orientation={orientation}
      ref={ref}
      size={size}
      value={value}
      {...rest}
    >
      <SegmentList
        className={classNames?.list}
        data-slot="segment-list"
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
          <SegmentTrigger
            className={classNames?.trigger}
            data-slot="segment-trigger"
            dir={dir}
            disabled={disabled || item.disabled}
            enableIndicator={enableIndicator}
            key={item.value}
            size={size}
            type={type}
            value={item.value}
            {...triggerProps}
          >
            {item.label}
          </SegmentTrigger>
        ))}
      </SegmentList>
    </SegmentRoot>
  );
};

Segment.displayName = 'SegmentUI';

export default Segment;
