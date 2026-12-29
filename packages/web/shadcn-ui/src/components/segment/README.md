# Segment

English | [简体中文](./README_zh.md)

A row of options where one is selected at a time, for switching a view, a time range or a filter. Built on [Radix UI Tabs](https://www.radix-ui.com/primitives/docs/components/tabs), and shares its styles with [`Tabs`](../tabs).

`Segment` does not render any content for the options. To switch between content panels, use [`Tabs`](../tabs). For a field in a form, use [`Radio`](../radio). For many options, use [`Select`](../select).

## Usage

```tsx
import { Segment } from '@skyroc/web-ui';
import { useState } from 'react';

const items = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' }
];

const Demo = () => {
  const [range, setRange] = useState('day');

  return (
    <Segment
      items={items}
      listProps={{ 'aria-label': 'Time range' }}
      value={range}
      onValueChange={setRange}
    />
  );
};
```

### Uncontrolled

Set the initial option with `defaultValue` when you do not need to manage the state yourself.

```tsx
<Segment
  defaultValue="day"
  items={items}
/>
```

### Icons

`label` accepts any content. Give an icon-only option a text for screen readers.

```tsx
<Segment
  value={view}
  items={[
    {
      label: (
        <>
          <List className="size-4" />
          <span className="sr-only">List</span>
        </>
      ),
      value: 'list'
    },
    {
      label: (
        <>
          <LayoutGrid className="size-4" />
          <span className="sr-only">Grid</span>
        </>
      ),
      value: 'grid'
    }
  ]}
  onValueChange={setView}
/>
```

### Types

`pill` puts the selected option on a raised background. `line` marks it with a line, and makes its text bold in the primary color.

```tsx
<Segment
  items={items}
  type="line"
  value={range}
  onValueChange={setRange}
/>
```

### Shape

```tsx
<Segment
  items={items}
  shape="rounded"
  value={range}
  onValueChange={setRange}
/>
```

### Full width

The control is as wide as its options by default. With `fill="full"` it fills its container.

```tsx
<Segment
  fill="full"
  items={items}
  value={range}
  onValueChange={setRange}
/>
```

### Vertical

```tsx
<Segment
  items={items}
  orientation="vertical"
  value={range}
  onValueChange={setRange}
/>
```

### Disabled

Set `disabled` on `Segment` to disable all options, or on an item to disable only that one.

```tsx
<Segment
  value={range}
  items={[
    { label: 'Day', value: 'day' },
    { disabled: true, label: 'Week', value: 'week' }
  ]}
  onValueChange={setRange}
/>
```

### Sizes

`size` changes the text and spacing.

| Size  | Text |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 20px |

### Styling

`className` applies to the root. Use `classNames` for the other parts.

```tsx
<Segment
  classNames={{
    indicator: 'bg-primary',
    trigger: 'data-[state=active]:text-primary-foreground'
  }}
  items={items}
  value={range}
  onValueChange={setRange}
/>
```

## API

### Segment

Also accepts the other Radix `Tabs.Root` props and native `div` attributes. They are passed to the root, and so is `ref`.

| Prop              | Type                                            | Default        | Description                                                          |
| ----------------- | ----------------------------------------------- | -------------- | -------------------------------------------------------------------- |
| `items`           | `SegmentOptionData[]`                           | -              | Options; required                                                    |
| `value`           | `string`                                        | -              | Selected value, controlled                                           |
| `defaultValue`    | `string`                                        | -              | Initial selected value, uncontrolled                                 |
| `onValueChange`   | `(value: string) => void`                       | -              | Called when the selection changes                                    |
| `disabled`        | `boolean`                                       | `false`        | Disable all options                                                  |
| `type`            | `'pill' \| 'line'`                              | `'pill'`       | Style of the selected option                                         |
| `shape`           | `'square' \| 'rounded'`                         | `'square'`     | Corners of the track and indicator                                   |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`         | Text and spacing                                                     |
| `fill`            | `'auto' \| 'full'`                              | `'auto'`       | Fit the options or fill the container                                |
| `orientation`     | `'horizontal' \| 'vertical'`                    | `'horizontal'` | Layout direction                                                     |
| `enableIndicator` | `boolean`                                       | `true`         | Show the indicator that slides to the selected option                |
| `activationMode`  | `'automatic' \| 'manual'`                       | `'automatic'`  | Select with the arrow keys, or only with `Enter` or `Space`          |
| `loop`            | `boolean`                                       | `true`         | Move from the last option to the first with the arrow keys, and back |
| `dir`             | `'ltr' \| 'rtl'`                                | `'ltr'`        | Reading direction                                                    |
| `className`       | `ClassValue`                                    | -              | Root class; merged with `classNames.root`                            |
| `classNames`      | `TabsUi`                                        | -              | Class for each slot                                                  |
| `listProps`       | `TabsListProps`                                 | -              | Props passed to the track                                            |
| `triggerProps`    | `Partial<TabsTriggerProps>`                     | -              | Props passed to every option                                         |

### SegmentOptionData

| Field      | Type        | Description                  |
| ---------- | ----------- | ---------------------------- |
| `value`    | `string`    | Unique value of the option   |
| `label`    | `ReactNode` | Content of the option        |
| `disabled` | `boolean`   | Disable the option; optional |

### classNames slots

| Slot            | Element                                                  |
| --------------- | -------------------------------------------------------- |
| `root`          | Outer container                                          |
| `list`          | Track that holds the options                             |
| `trigger`       | Each option                                              |
| `indicatorRoot` | Box that moves to the selected option and takes its size |
| `indicator`     | Visible background or line inside `indicatorRoot`        |

`TabsUi` also has a `content` slot, which has no effect here.

## Accessibility

- The options are announced as tabs. Name the group with `listProps={{ 'aria-label': '...' }}`.
- The arrow keys move between options and select them. If selecting is slow, for example because it loads data, set `activationMode="manual"`.

## Notes

- A `className` in `listProps` or `triggerProps` replaces the matching `classNames` entry instead of merging with it.
- `disabled` in `triggerProps` overrides `disabled` on `Segment` and on every item.
- `ConfigProvider` can set `classNames`, `enableIndicator`, `orientation` and `size` for all segments through `segment`.
