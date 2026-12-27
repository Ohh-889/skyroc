# Calendar

English | [简体中文](./README_zh.md)

Displays a month grid for picking a single date, several dates or a date range. Built on [React DayPicker](https://daypicker.dev) and styled with `tailwind-variants`.

- **`Calendar`**: the calendar itself; accepts all `DayPicker` props.
- **`CalendarDayButton`**: the button inside each day cell, used as a base when customizing days.

## Usage

```tsx
import { Calendar } from '@skyroc/web-ui';
import { useState } from 'react';

const Demo = () => {
  const [date, setDate] = useState<Date>();

  return (
    <Calendar
      className="rounded-md border"
      mode="single"
      selected={date}
      onSelect={setDate}
    />
  );
};
```

### Selection modes

`mode` determines the type of `selected` and the first argument of `onSelect`. Without `mode`, the calendar is display-only.

| Mode       | Value                                    | Behavior                                                    |
| ---------- | ---------------------------------------- | ----------------------------------------------------------- |
| `single`   | `Date \| undefined`                      | Clicking the selected day clears it                         |
| `multiple` | `Date[] \| undefined`                    | Clicking a day adds or removes it                           |
| `range`    | `{ from: Date \| undefined; to?: Date }` | The first click sets both ends; the next click extends them |

Set `required` to prevent the selection from being cleared. In `multiple` and `range` modes, `min` and `max` limit the selection.

```tsx
const [range, setRange] = useState<DateRange>();

<Calendar
  mode="range"
  numberOfMonths={2}
  selected={range}
  onSelect={setRange}
/>;
```

`DateRange` is exported by `react-day-picker`. Multiple months are stacked on small screens and placed side by side from the `md` breakpoint.

### Disabled dates

`disabled` accepts a date, a range, a matcher such as `{ before: date }`, a function, or an array of these. In `range` mode, a range can still span disabled days unless `excludeDisabled` is set.

```tsx
<Calendar
  disabled={[{ before: new Date() }, { dayOfWeek: [0, 6] }]}
  mode="single"
  selected={date}
  onSelect={setDate}
/>
```

### Month and year dropdowns

Use `captionLayout="dropdown"` to jump to distant dates, such as a birthday. `startMonth` and `endMonth` set the available months; by default they run from 100 years ago to the end of the current year.

```tsx
<Calendar
  captionLayout="dropdown"
  endMonth={new Date(2030, 11)}
  mode="single"
  selected={date}
  startMonth={new Date(1980, 0)}
  onSelect={setDate}
/>
```

### Localization

Pass a `locale` to translate the caption, month dropdown, weekdays and screen reader labels, and to set the first day of the week.

```tsx
import { zhCN } from 'react-day-picker/locale';

<Calendar
  captionLayout="dropdown"
  locale={zhCN}
/>;
```

### Date picker

Place the calendar in a [`Popover`](../popover) and close it after a date is selected.

```tsx
const [open, setOpen] = useState(false);
const [date, setDate] = useState<Date>();

<Popover
  className="p-0"
  open={open}
  trigger={<Button variant="pure">{date ? date.toLocaleDateString() : 'Pick a date'}</Button>}
  onOpenChange={setOpen}
>
  <Calendar
    mode="single"
    selected={date}
    onSelect={value => {
      setDate(value);
      setOpen(false);
    }}
  />
</Popover>;
```

### Sizes

`size` sets the cell size, padding and text size. Weekdays and week numbers are slightly smaller than the size listed.

| Size  | Cell | Text |
| ----- | ---- | ---- |
| `xs`  | 24px | 10px |
| `sm`  | 28px | 12px |
| `md`  | 32px | 14px |
| `lg`  | 36px | 16px |
| `xl`  | 40px | 18px |
| `2xl` | 48px | 20px |

To change only the cell size, override `--cell-size`, for example `className="[--cell-size:3.5rem]"`.

### Custom days

Extend `CalendarDayButton` and pass it to `components.DayButton`. A `span` placed after the day number is shown in smaller, lighter text. Define the component outside of render so that it is not recreated each time.

```tsx
import type { CalendarDayButtonProps } from '@skyroc/web-ui';
import { Calendar, CalendarDayButton } from '@skyroc/web-ui';

const PriceDayButton = (props: CalendarDayButtonProps) => {
  const { children, ...rest } = props;

  const isWeekend = [0, 6].includes(rest.day.date.getDay());

  return (
    <CalendarDayButton {...rest}>
      {children}
      <span>{isWeekend ? '$120' : '$100'}</span>
    </CalendarDayButton>
  );
};

const Demo = () => (
  <Calendar
    className="[--cell-size:3rem]"
    components={{ DayButton: PriceDayButton }}
    mode="single"
  />
);
```

## API

### Calendar

Accepts all `DayPicker` props. Common ones are listed below; see the [DayPicker documentation](https://daypicker.dev) for the rest.

| Prop              | Type                                                             | Default   | Description                                                  |
| ----------------- | ---------------------------------------------------------------- | --------- | ------------------------------------------------------------ |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                  | `'md'`    | Cell size, text size and padding                             |
| `buttonVariant`   | `ButtonProps['variant']`                                         | `'ghost'` | Variant of the previous and next month buttons               |
| `mode`            | `'single' \| 'multiple' \| 'range'`                              | -         | Selection mode                                               |
| `selected`        | `Date \| Date[] \| DateRange`                                    | -         | Selected value; its type depends on `mode`                   |
| `onSelect`        | `(selected, triggerDate, modifiers, event) => void`              | -         | Called when the selection changes                            |
| `required`        | `boolean`                                                        | `false`   | Prevent the selection from being cleared                     |
| `disabled`        | `Matcher \| Matcher[]`                                           | -         | Dates that cannot be selected                                |
| `defaultMonth`    | `Date`                                                           | -         | Month shown initially; the current month if not set          |
| `month`           | `Date`                                                           | -         | Displayed month (controlled)                                 |
| `onMonthChange`   | `(month: Date) => void`                                          | -         | Called when the displayed month changes                      |
| `startMonth`      | `Date`                                                           | -         | Earliest month that can be shown                             |
| `endMonth`        | `Date`                                                           | -         | Latest month that can be shown                               |
| `captionLayout`   | `'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years'` | `'label'` | Show the caption as text or as dropdowns                     |
| `numberOfMonths`  | `number`                                                         | `1`       | Number of months shown                                       |
| `showOutsideDays` | `boolean`                                                        | `true`    | Show days from the adjacent months                           |
| `showWeekNumber`  | `boolean`                                                        | `false`   | Show week numbers                                            |
| `locale`          | `Partial<DayPickerLocale>`                                       | `enUS`    | Language and first day of the week                           |
| `dir`             | `string`                                                         | -         | Text direction; inherited from the page if not set           |
| `className`       | `string`                                                         | -         | Root class                                                   |
| `classNames`      | `Partial<ClassNames>`                                            | -         | Class for each part; replaces the built-in class of the part |
| `components`      | `Partial<CustomComponents>`                                      | -         | Replace internal components                                  |

### CalendarDayButton

Accepts the props DayPicker passes to `DayButton`, including native `button` attributes.

| Prop        | Type          | Default | Description                                      |
| ----------- | ------------- | ------- | ------------------------------------------------ |
| `day`       | `CalendarDay` | -       | The day to render; `day.date` is its `Date`      |
| `modifiers` | `Modifiers`   | -       | State of the day, such as `selected` and `today` |
| `children`  | `ReactNode`   | -       | Button content; DayPicker passes the day number  |
| `className` | `string`      | -       | Button class                                     |

## Notes

- `selected` does not change the displayed month. Set `defaultMonth` to open the calendar at the selected date.
- Keys passed to `classNames` replace the built-in styles of that part, including its layout. To adjust the root only, use `className`.
- `react-day-picker` must be installed in your project to import `DateRange` or a locale from it.
- `ConfigProvider` can set `buttonVariant`, `dir`, `locale`, `size` and `weekStartsOn` for all calendars through `calendar`.
