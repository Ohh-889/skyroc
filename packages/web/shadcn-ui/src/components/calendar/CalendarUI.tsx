'use client';

import { cn } from '@skyroc/utils';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ChevronProps, RootProps, WeekNumberProps } from 'react-day-picker';
import { DayPicker, defaultDateLib, getDefaultClassNames } from 'react-day-picker';
import { buttonVariants } from '../button/button-variants';
import { calendarVariants } from './calendar-variants';
import CalendarDayButton from './CalendarDayButton';
import type { CalendarProps } from './types';

const CalendarRoot = (props: RootProps) => {
  const { className, rootRef, ...rest } = props;

  return (
    <div
      {...rest}
      className={className}
      data-slot="calendar"
      ref={rootRef}
    />
  );
};

const CalendarWeekNumber = (props: WeekNumberProps) => {
  const { children, ...rest } = props;

  return (
    <th {...rest}>
      <div className="flex size-[var(--cell-size)] items-center justify-center text-center">{children}</div>
    </th>
  );
};

/**
 * 显式传入 `dir` 时 DayPicker 会自己翻转左右箭头；没传时方向可能继承自外层 `dir="rtl"`， 这时由 CSS 的 `rtl:`
 * 变体兜底翻转。两个版本分开定义在模块顶层，避免两者叠加转两次，也避免每次渲染生成新组件。
 */
const renderChevron = (chevronProps: ChevronProps, flipInRtl: boolean) => {
  const { className, orientation, ...rest } = chevronProps;

  const isHorizontal = orientation === 'left' || orientation === 'right';

  const cls = cn('size-[1.15em]', flipInRtl && isHorizontal && 'rtl:rotate-180', className);

  if (orientation === 'left') {
    return (
      <ChevronLeft
        {...rest}
        className={cls}
      />
    );
  }

  if (orientation === 'right') {
    return (
      <ChevronRight
        {...rest}
        className={cls}
      />
    );
  }

  return (
    <ChevronDown
      {...rest}
      className={cls}
    />
  );
};

/** 方向由 DayPicker 的 `dir` 处理 */
const CalendarChevron = (props: ChevronProps) => renderChevron(props, false);

/** 方向继承自外层 DOM，用 CSS 翻转 */
const CalendarChevronInherited = (props: ChevronProps) => renderChevron(props, true);

const CalendarUI = (props: CalendarProps) => {
  const {
    buttonVariant = 'ghost',
    captionLayout = 'label',
    className,
    classNames,
    components,
    dir,
    formatters,
    showOutsideDays = true,
    size,
    ...rest
  } = props;

  const slots = calendarVariants({ size });

  const defaults = getDefaultClassNames();

  const navButton = cn(buttonVariants({ color: 'accent', shadow: 'none', variant: buttonVariant }), slots.buttonNav());

  return (
    <DayPicker
      captionLayout={captionLayout}
      className={cn(slots.root(), className)}
      dir={dir}
      showOutsideDays={showOutsideDays}
      classNames={{
        button_next: cn(navButton, defaults.button_next),
        button_previous: cn(navButton, defaults.button_previous),
        caption_label: cn(
          slots.captionLabel(),
          captionLayout !== 'label' && slots.captionLabelDropdown(),
          defaults.caption_label
        ),
        day: cn(
          slots.day(),
          rest.showWeekNumber
            ? '[&:nth-child(2)[data-selected=true]_button]:rounded-s-md'
            : '[&:first-child[data-selected=true]_button]:rounded-s-md',
          defaults.day
        ),
        disabled: cn(slots.disabled(), defaults.disabled),
        dropdown: cn(slots.dropdown(), defaults.dropdown),
        dropdown_root: cn(slots.dropdownRoot(), defaults.dropdown_root),
        dropdowns: cn(slots.dropdowns(), defaults.dropdowns),
        hidden: cn(slots.hidden(), defaults.hidden),
        month: cn(slots.month(), defaults.month),
        month_caption: cn(slots.monthCaption(), defaults.month_caption),
        month_grid: cn(slots.monthGrid(), defaults.month_grid),
        months: cn(slots.months(), defaults.months),
        nav: cn(slots.nav(), defaults.nav),
        outside: cn(slots.outside(), defaults.outside),
        range_end: cn(slots.rangeEnd(), defaults.range_end),
        range_middle: cn(slots.rangeMiddle(), defaults.range_middle),
        range_start: cn(slots.rangeStart(), defaults.range_start),
        root: cn(defaults.root),
        today: cn(slots.today(), defaults.today),
        week: cn(slots.week(), defaults.week),
        week_number: cn(slots.weekNumber(), defaults.week_number),
        week_number_header: cn(slots.weekNumberHeader(), defaults.week_number_header),
        weekday: cn(slots.weekday(), defaults.weekday),
        weekdays: cn(slots.weekdays(), defaults.weekdays),
        ...classNames
      }}
      components={{
        Chevron: dir ? CalendarChevron : CalendarChevronInherited,
        DayButton: CalendarDayButton,
        Root: CalendarRoot,
        WeekNumber: CalendarWeekNumber,
        ...components
      }}
      formatters={{
        // Format with DayPicker's dateLib so the month names follow `locale`
        // 使用 DayPicker 的 dateLib 格式化，月份名称跟随 `locale`
        formatMonthDropdown: (date, dateLib = defaultDateLib) => dateLib.format(date, 'LLL'),
        ...formatters
      }}
      {...rest}
    />
  );
};

export default CalendarUI;
