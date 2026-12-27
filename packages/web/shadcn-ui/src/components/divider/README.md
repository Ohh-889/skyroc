# Divider

English | [简体中文](./README_zh.md)

A line that separates content, horizontal or vertical, with an optional label. Built on [Radix UI Separator](https://www.radix-ui.com/primitives/docs/components/separator) and styled with `tailwind-variants`.

- **`Divider`**: the line, with a label when `children`, `leading` or `trailing` is set. Suits most cases.
- **`DividerRoot` / `DividerLabel`**: the line and the label, for composing them yourself.

## Usage

```tsx
import { Divider } from '@skyroc/web-ui';

const Demo = () => (
  <div className="space-y-6">
    <Divider />
    <Divider>Or continue with</Divider>
  </div>
);
```

### Vertical

A vertical divider takes the height of its parent, so the parent needs a fixed height.

```tsx
<div className="flex h-5 items-center gap-4">
  <span>Docs</span>
  <Divider orientation="vertical" />
  <span>Blog</span>
</div>
```

In a flex row without a fixed height, stretch the divider instead: `className="h-auto self-stretch"`.

### Line styles

`border` can be `solid`, `dashed` or `dotted`.

```tsx
<Divider border="dashed">Draft</Divider>
```

### Label position

`align` moves the label along the line.

| Align    | Horizontal     | Vertical        |
| -------- | -------------- | --------------- |
| `start`  | Near the start | Near the top    |
| `center` | Center         | Center          |
| `end`    | Near the end   | Near the bottom |

```tsx
<Divider align="start">Account</Divider>
```

### Icons

`leading` and `trailing` are shown before and after the label text.

```tsx
<Divider leading={<Star className="size-4" />}>Featured</Divider>
```

### Sizes

`size` sets the text size and spacing of the label. It does not change the line.

| Size  | Text |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 24px |

### Styling

`className` applies to the line, for example to set its margin or color. Use `classNames.label` for the label.

The label covers the line with the page background color. On another background, give the label the same color:

```tsx
<div className="bg-muted p-4">
  <Divider
    className="my-4 border-primary"
    classNames={{ label: 'bg-muted text-primary' }}
  >
    New
  </Divider>
</div>
```

### Composing the parts

Pass the same `orientation` to both parts.

```tsx
<DividerRoot orientation="horizontal">
  <DividerLabel
    align="end"
    orientation="horizontal"
  >
    More
  </DividerLabel>
</DividerRoot>
```

## API

### Divider

Other native `div` attributes are passed to the root element.

| Prop          | Type                                            | Default        | Description                                 |
| ------------- | ----------------------------------------------- | -------------- | ------------------------------------------- |
| `children`    | `ReactNode`                                     | -              | Label text                                  |
| `orientation` | `'horizontal' \| 'vertical'`                    | `'horizontal'` | Direction of the line                       |
| `border`      | `'solid' \| 'dashed' \| 'dotted'`               | `'solid'`      | Line style                                  |
| `align`       | `'start' \| 'center' \| 'end'`                  | `'center'`     | Position of the label along the line        |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`         | Text size and spacing of the label          |
| `leading`     | `ReactNode`                                     | -              | Content before the label text               |
| `trailing`    | `ReactNode`                                     | -              | Content after the label text                |
| `decorative`  | `boolean`                                       | `false`        | Hide the separator role from screen readers |
| `className`   | `ClassValue`                                    | -              | Root class; replaces `classNames.root`      |
| `classNames`  | `DividerUi`                                     | -              | Class for each slot                         |

### Parts

| Part           | Element | Main props                                                    |
| -------------- | ------- | ------------------------------------------------------------- |
| `DividerRoot`  | `div`   | `orientation`, `border`, `decorative`, `className`, `asChild` |
| `DividerLabel` | `span`  | `align`, `orientation`, `size`, `className`                   |

### classNames slots

| Slot    | Element           |
| ------- | ----------------- |
| `root`  | The line          |
| `label` | Label on the line |

## Accessibility

- The root has `role="separator"`, and screen readers may skip the text inside a separator. If the label matters, set `decorative` so that it is read as normal text.
- Also set `decorative` when the line is purely visual.

## Notes

- A horizontal label stays on one line and is centered on its position, so a long label with `align="start"` or `"end"` can extend past the line. Keep such labels short.
- `ConfigProvider` can set `className`, `classNames`, `orientation` and `size` for all dividers through `divider`.
