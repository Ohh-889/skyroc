'use client';

import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import SliderRange from './SliderRange';
import SliderRoot from './SliderRoot';
import { SliderThumb } from './SliderThumb';
import SliderTrack from './SliderTrack';
import type { SliderProps } from './types';

const SliderUI = forwardRef<ComponentRef<typeof SliderRoot>, SliderProps>((props, ref) => {
  const { className, classNames, color, defaultValue, rangeProps, size, thumbProps, trackProps, value, ...rest } =
    props;

  // Match Radix's own default of `[min]`, so an uncontrolled slider without a value still renders its thumb.
  // 与 Radix 的默认值 `[min]` 保持一致，未传值的非受控滑动条也能渲染出滑块。
  const thumbValues = value ?? defaultValue ?? [rest.min ?? 0];

  return (
    <SliderRoot
      className={className || classNames?.root}
      defaultValue={defaultValue}
      ref={ref}
      size={size}
      value={value}
      {...rest}
    >
      <SliderTrack
        className={classNames?.track}
        color={color}
        size={size}
        {...trackProps}
      >
        <SliderRange
          className={classNames?.range}
          color={color}
          {...rangeProps}
        />
      </SliderTrack>

      {thumbValues.map((_, index) => (
        <SliderThumb
          className={classNames?.thumb}
          color={color}
          key={String(index)}
          size={size}
          {...thumbProps}
        />
      ))}
    </SliderRoot>
  );
});

SliderUI.displayName = 'SliderUI';

export default SliderUI;
