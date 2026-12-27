'use client';

import { cn } from '@skyroc/utils';
import { useEffect, useRef } from 'react';
import { getDefaultClassNames } from 'react-day-picker';
import { Button } from '../button';
import { calendarVariants } from './calendar-variants';
import type { CalendarDayButtonProps } from './types';

const CalendarDayButton = (props: CalendarDayButtonProps) => {
  const { className, day, modifiers, ...rest } = props;

  const ref = useRef<HTMLButtonElement>(null);

  const { dayButton } = calendarVariants();

  const isSelectedSingle = Boolean(
    modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle
  );

  // 键盘导航时 DayPicker 只更新 focused 修饰符，需要手动把焦点移到对应按钮上
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      {...rest}
      className={cn(dayButton(), getDefaultClassNames().day, className)}
      color="accent"
      data-day={day.date.toLocaleDateString()}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-range-start={modifiers.range_start}
      data-selected-single={isSelectedSingle}
      ref={ref}
      shadow="none"
      variant="ghost"
    />
  );
};

export default CalendarDayButton;
