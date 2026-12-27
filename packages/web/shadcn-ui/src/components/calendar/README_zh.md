# Calendar 日历

[English](./README.md) | 简体中文

以月历形式展示日期，可选择单个日期、多个日期或日期范围。基于 [React DayPicker](https://daypicker.dev) 封装，使用 `tailwind-variants` 管理样式。

- **`Calendar`**：日历本身，支持 `DayPicker` 的所有属性。
- **`CalendarDayButton`**：日期格中的按钮，自定义日期格时可在它的基础上扩展。

## 使用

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

### 选择模式

`mode` 决定 `selected` 和 `onSelect` 第一个参数的类型。不设置 `mode` 时，日历仅用于展示。

| 模式       | 值                                       | 行为                                         |
| ---------- | ---------------------------------------- | -------------------------------------------- |
| `single`   | `Date \| undefined`                      | 再次点击已选日期会取消选择                   |
| `multiple` | `Date[] \| undefined`                    | 点击日期可添加或移除                         |
| `range`    | `{ from: Date \| undefined; to?: Date }` | 首次点击同时设置起止日期，再次点击则扩展范围 |

设置 `required` 后不能清空选择。在 `multiple` 和 `range` 模式下，可用 `min` 和 `max` 限制选择。

```tsx
const [range, setRange] = useState<DateRange>();

<Calendar
  mode="range"
  numberOfMonths={2}
  selected={range}
  onSelect={setRange}
/>;
```

`DateRange` 由 `react-day-picker` 导出。显示多个月份时，小屏幕上纵向排列，达到 `md` 断点后横向排列。

### 禁用日期

`disabled` 可传入日期、日期范围、`{ before: date }` 这类匹配条件、函数，或由它们组成的数组。在 `range` 模式下，选中的范围仍可跨过禁用日期，设置 `excludeDisabled` 可避免这种情况。

```tsx
<Calendar
  disabled={[{ before: new Date() }, { dayOfWeek: [0, 6] }]}
  mode="single"
  selected={date}
  onSelect={setDate}
/>
```

### 年月下拉

选择生日等较远的日期时，可设置 `captionLayout="dropdown"` 快速跳转。可选月份由 `startMonth` 和 `endMonth` 决定，默认从 100 年前到今年年底。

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

### 多语言

传入 `locale` 可翻译标题、月份下拉、星期和屏幕阅读器标签，并设置每周的第一天。

```tsx
import { zhCN } from 'react-day-picker/locale';

<Calendar
  captionLayout="dropdown"
  locale={zhCN}
/>;
```

### 日期选择器

将日历放入 [`Popover`](../popover)，并在选中日期后关闭。

```tsx
const [open, setOpen] = useState(false);
const [date, setDate] = useState<Date>();

<Popover
  className="p-0"
  open={open}
  trigger={<Button variant="pure">{date ? date.toLocaleDateString() : '选择日期'}</Button>}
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

### 尺寸

`size` 控制日期格大小、内边距和字号。星期和周数的字号比表中略小。

| 尺寸  | 日期格 | 字号 |
| ----- | ------ | ---- |
| `xs`  | 24px   | 10px |
| `sm`  | 28px   | 12px |
| `md`  | 32px   | 14px |
| `lg`  | 36px   | 16px |
| `xl`  | 40px   | 18px |
| `2xl` | 48px   | 20px |

只需调整日期格大小时，可覆盖 `--cell-size`，如 `className="[--cell-size:3.5rem]"`。

### 自定义日期格

在 `CalendarDayButton` 的基础上扩展，再传给 `components.DayButton`。日期数字后的 `span` 会以更小、更浅的文字显示。请在渲染函数之外定义该组件，避免每次渲染都重新创建。

```tsx
import type { CalendarDayButtonProps } from '@skyroc/web-ui';
import { Calendar, CalendarDayButton } from '@skyroc/web-ui';

const PriceDayButton = (props: CalendarDayButtonProps) => {
  const { children, ...rest } = props;

  const isWeekend = [0, 6].includes(rest.day.date.getDay());

  return (
    <CalendarDayButton {...rest}>
      {children}
      <span>{isWeekend ? '¥120' : '¥100'}</span>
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

支持 `DayPicker` 的所有属性，下表仅列出常用部分，其余见 [DayPicker 文档](https://daypicker.dev)。

| 属性              | 类型                                                             | 默认值    | 说明                                   |
| ----------------- | ---------------------------------------------------------------- | --------- | -------------------------------------- |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                  | `'md'`    | 日期格大小、字号与内边距               |
| `buttonVariant`   | `ButtonProps['variant']`                                         | `'ghost'` | 上个月和下个月按钮的变体               |
| `mode`            | `'single' \| 'multiple' \| 'range'`                              | -         | 选择模式                               |
| `selected`        | `Date \| Date[] \| DateRange`                                    | -         | 选中的值，类型由 `mode` 决定           |
| `onSelect`        | `(selected, triggerDate, modifiers, event) => void`              | -         | 选中的值变化时触发                     |
| `required`        | `boolean`                                                        | `false`   | 不允许清空选择                         |
| `disabled`        | `Matcher \| Matcher[]`                                           | -         | 不可选择的日期                         |
| `defaultMonth`    | `Date`                                                           | -         | 初始显示的月份，不设置时为当前月份     |
| `month`           | `Date`                                                           | -         | 当前显示的月份（受控）                 |
| `onMonthChange`   | `(month: Date) => void`                                          | -         | 显示的月份变化时触发                   |
| `startMonth`      | `Date`                                                           | -         | 可显示的最早月份                       |
| `endMonth`        | `Date`                                                           | -         | 可显示的最晚月份                       |
| `captionLayout`   | `'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years'` | `'label'` | 标题显示为文字或下拉                   |
| `numberOfMonths`  | `number`                                                         | `1`       | 显示的月份数量                         |
| `showOutsideDays` | `boolean`                                                        | `true`    | 显示相邻月份的日期                     |
| `showWeekNumber`  | `boolean`                                                        | `false`   | 显示周数                               |
| `locale`          | `Partial<DayPickerLocale>`                                       | `enUS`    | 语言与每周的第一天                     |
| `dir`             | `string`                                                         | -         | 文字方向，不设置时继承页面             |
| `className`       | `string`                                                         | -         | 根元素 class                           |
| `classNames`      | `Partial<ClassNames>`                                            | -         | 各部分的 class，会替换该部分的内置样式 |
| `components`      | `Partial<CustomComponents>`                                      | -         | 替换内部组件                           |

### CalendarDayButton

支持 DayPicker 传给 `DayButton` 的属性，包括原生 `button` 的属性。

| 属性        | 类型          | 默认值 | 说明                                     |
| ----------- | ------------- | ------ | ---------------------------------------- |
| `day`       | `CalendarDay` | -      | 要渲染的日期，`day.date` 为对应的 `Date` |
| `modifiers` | `Modifiers`   | -      | 日期的状态，如 `selected`、`today`       |
| `children`  | `ReactNode`   | -      | 按钮内容，DayPicker 会传入日期数字       |
| `className` | `string`      | -      | 按钮的 class                             |

## 注意事项

- `selected` 不会改变显示的月份。如需打开时定位到已选日期，请设置 `defaultMonth`。
- 传给 `classNames` 的项会替换对应部分的内置样式，包括布局。只调整根元素时，请使用 `className`。
- 从 `react-day-picker` 导入 `DateRange` 或语言包时，需要在项目中安装该依赖。
- 可通过 `ConfigProvider` 的 `calendar` 统一设置所有日历的 `buttonVariant`、`dir`、`locale`、`size` 和 `weekStartsOn`。
