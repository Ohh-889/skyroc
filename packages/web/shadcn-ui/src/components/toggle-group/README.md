# ToggleGroup

English | [简体中文](./README_zh.md)

A set of related toggle buttons, where one or several can be pressed, such as text alignment or text formatting. Built on [Radix UI Toggle Group](https://www.radix-ui.com/primitives/docs/components/toggle-group), and shares its styles with [`Toggle`](../toggle).

- **`ToggleGroup`**: renders the buttons from `items`, enough for most cases.
- **`ToggleGroupRoot` / `ToggleGroupItem`**: compose the buttons yourself when you need full control over the structure.

For a single button, use [`Toggle`](../toggle). To switch between views where one is always selected, use [`Segment`](../segment). For a field in a form, use [`Radio`](../radio) or [`Checkbox`](../checkbox).

## Usage

```tsx
import { ToggleGroup } from '@skyroc/web-ui';
import { useState } from 'react';

const items = [
  { label: 'Left', value: 'left' },
  { label: 'Center', value: 'center' },
  { label: 'Right', value: 'right' }
];

const Demo = () => {
  const [align, setAlign] = useState('left');

  return (
    <ToggleGroup
      aria-label="Text alignment"
      items={items}
      type="single"
      value={align}
      onValueChange={setAlign}
    />
  );
};
```

`type` is required. Use `defaultValue` if you do not need to control the state.

### Keep one selected

With `type="single"`, clicking the pressed button releases it, and `onValueChange` receives an empty string. Ignore the empty value to always keep one selected.

```tsx
<ToggleGroup
  aria-label="Text alignment"
  items={items}
  type="single"
  value={align}
  onValueChange={value => {
    if (value) setAlign(value);
  }}
/>
```

### Multiple selection

With `type="multiple"`, `value` is an array, and `onValueChange` receives the full new array. The values are in the order they were pressed, not the order of `items`.

```tsx
const [formats, setFormats] = useState<string[]>(['bold']);

<ToggleGroup
  aria-label="Text formatting"
  type="multiple"
  value={formats}
  items={[
    { label: 'Bold', value: 'bold' },
    { label: 'Italic', value: 'italic' },
    { disabled: true, label: 'Underline', value: 'underline' }
  ]}
  onValueChange={setFormats}
/>;
```

### Icons

`label` accepts any content. When it is only an icon, give the item an `aria-label`.

```tsx
<ToggleGroup
  aria-label="Text alignment"
  type="single"
  items={[
    { 'aria-label': 'Left', label: <AlignLeft className="size-4" />, value: 'left' },
    { 'aria-label': 'Center', label: <AlignCenter className="size-4" />, value: 'center' }
  ]}
/>
```

### Custom content

`itemRender` replaces the content of every button. It receives the item.

```tsx
<ToggleGroup
  aria-label="Text formatting"
  classNames={{ toggle: 'gap-2' }}
  items={items}
  type="multiple"
  itemRender={item => (
    <>
      <span>{item.label}</span>
      <kbd className="text-muted-foreground">{shortcuts[item.value]}</kbd>
    </>
  )}
/>
```

### Variants and sizes

`variant` and `size` apply to every button, and an item can override them with its own. The button sizes are the same as those of [`Toggle`](../toggle/README.md#sizes); `size` on the group also changes the gap between buttons.

```tsx
<ToggleGroup
  aria-label="Text alignment"
  items={items}
  size="sm"
  type="single"
  variant="outline"
/>
```

| Size  | Gap  |
| ----- | ---- |
| `xs`  | 6px  |
| `sm`  | 7px  |
| `md`  | 8px  |
| `lg`  | 10px |
| `xl`  | 12px |
| `2xl` | 12px |

### Vertical layout

`orientation` only sets which arrow keys move the focus. Add `flex-col` to change the layout.

```tsx
<ToggleGroup
  aria-label="Text alignment"
  className="flex-col"
  items={items}
  orientation="vertical"
  type="single"
/>
```

### Compose the parts

The parts are exported from `@skyroc/web-ui/primitives`. `ToggleGroupItem` does not read `size` from `ToggleGroupRoot`, so set it on each one.

```tsx
import { ToggleGroupItem, ToggleGroupRoot } from '@skyroc/web-ui/primitives';

<ToggleGroupRoot
  aria-label="Text formatting"
  size="sm"
  type="multiple"
>
  <ToggleGroupItem
    size="sm"
    value="bold"
  >
    Bold
  </ToggleGroupItem>
  <ToggleGroupItem
    size="sm"
    value="italic"
  >
    Italic
  </ToggleGroupItem>
</ToggleGroupRoot>;
```

## API

### ToggleGroup

Also accepts native `div` attributes. They are passed to the container, and so is `ref`.

| Prop            | Type                                                   | Default   | Description                                                                  |
| --------------- | ------------------------------------------------------ | --------- | ---------------------------------------------------------------------------- |
| `items`         | `ToggleGroupItemData[]`                                | -         | Required. Buttons to render                                                  |
| `type`          | `'single' \| 'multiple'`                               | -         | Required. Whether one or several buttons can be pressed                      |
| `value`         | `string \| string[]`                                   | -         | Pressed value (controlled); an array when `type` is `multiple`               |
| `defaultValue`  | `string \| string[]`                                   | -         | Initially pressed value (uncontrolled); an array when `type` is `multiple`   |
| `onValueChange` | `(value: string) => void \| (value: string[]) => void` | -         | Called when the value changes                                                |
| `itemRender`    | `(item: ToggleGroupItemData) => ReactNode`             | -         | Render the content of each button; `label` is used by default                |
| `disabled`      | `boolean`                                              | `false`   | Disable the whole group                                                      |
| `variant`       | `'ghost' \| 'outline'`                                 | `'ghost'` | Visual style of the buttons                                                  |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`        | `'md'`    | Size of the buttons and the gap                                              |
| `orientation`   | `'horizontal' \| 'vertical'`                           | -         | Arrow keys that move the focus; all four work when it is not set             |
| `loop`          | `boolean`                                              | `true`    | Whether the focus wraps around at the ends                                   |
| `rovingFocus`   | `boolean`                                              | `true`    | Move the focus with the arrow keys; when `false`, every button is a tab stop |
| `dir`           | `'ltr' \| 'rtl'`                                       | Inherited | Reading direction                                                            |
| `className`     | `ClassValue`                                           | -         | Container class; wins over `classNames.groupRoot` when the two conflict      |
| `classNames`    | `ToggleGroupClassNames`                                | -         | Class for each slot                                                          |

### ToggleGroupItemData

Also accepts native `button` attributes, such as `aria-label`, and `ref`.

| Field       | Type                                            | Default        | Description                                                    |
| ----------- | ----------------------------------------------- | -------------- | -------------------------------------------------------------- |
| `value`     | `string`                                        | -              | Required. Unique, non-empty value                              |
| `label`     | `ReactNode`                                     | -              | Required. Content of the button                                |
| `disabled`  | `boolean`                                       | `false`        | Disable the button                                             |
| `variant`   | `'ghost' \| 'outline'`                          | From the group | Visual style                                                   |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | From the group | Size                                                           |
| `className` | `ClassValue`                                    | -              | Button class; wins over `classNames.toggle` when they conflict |

### classNames slots

| Slot        | Element     |
| ----------- | ----------- |
| `groupRoot` | Container   |
| `toggle`    | Each button |

### ToggleGroupRoot

Accepts the same props as `ToggleGroup`, except `items`, `itemRender`, `variant` and `classNames`. Put `ToggleGroupItem` in its `children`.

### ToggleGroupItem

Accepts the same props as `ToggleGroupItemData`, with `children` instead of `label`. `variant` defaults to `'ghost'` and `size` to `'md'`.

## Accessibility

- With `single`, the group has the `radiogroup` role and the buttons have the `radio` role. With `multiple`, the group has the `toolbar` role and the buttons have `aria-pressed`.
- Give the group a name with `aria-label` or `aria-labelledby`.
- The group is a single tab stop. The arrow keys, `Home` and `End` move the focus, and `Space` or `Enter` toggles the focused button. Moving the focus does not change the value.

## Notes

- The container fills the available width and centers the buttons. Add `justify-start` or `w-fit` to change this.
- The value is not submitted with a form.
- `ConfigProvider` has no settings for `ToggleGroup`, and its `size` and `toggle` settings do not apply here.
