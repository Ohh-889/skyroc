# Progress

English | [简体中文](./README_zh.md)

A bar that shows how much of a task is complete, such as an upload or a multi-step form. Built on [Radix UI Progress](https://www.radix-ui.com/primitives/docs/components/progress), and styled with `tailwind-variants`.

When the progress is unknown, use [`Spinner`](../spinner). For content that is still loading, use [`Skeleton`](../skeleton). To let users pick a value, use [`Slider`](../slider).

## Usage

```tsx
import { Progress } from '@skyroc/web-ui';

const Demo = () => (
  <Progress
    aria-label="Upload progress"
    value={60}
  />
);
```

The bar fills the width of its container. It has no state of its own: update `value` and the bar animates to the new position.

### Maximum value

`max` is `100` by default. Set it to pass the raw numbers instead of a percentage.

```tsx
<Progress
  aria-label="Files uploaded"
  max={8}
  value={3}
/>
```

### Label

`Progress` does not render any text. Add the label yourself and link it with `aria-labelledby`.

```tsx
<div className="space-y-2">
  <div className="flex justify-between text-sm">
    <span id="upload-label">Uploading</span>
    <span>{value}%</span>
  </div>
  <Progress
    aria-labelledby="upload-label"
    value={value}
  />
</div>
```

### Colors

`color` sets the bar, and the track uses the same color at 20% opacity.

```tsx
<Progress
  aria-label="Storage used"
  color="warning"
  value={85}
/>
```

### Sizes

`size` changes the height.

| Size  | Height |
| ----- | ------ |
| `xs`  | 4px    |
| `sm`  | 6px    |
| `md`  | 8px    |
| `lg`  | 10px   |
| `xl`  | 12px   |
| `2xl` | 14px   |

### Styling

`className` applies to the track. Use `classNames.indicator` for the bar.

```tsx
<Progress
  aria-label="Upload progress"
  className="h-5 rounded-md"
  classNames={{ indicator: 'duration-500' }}
  value={60}
/>
```

## API

### Progress

Also accepts the other Radix `Progress.Root` props and native `div` attributes, except `children`. They are passed to the track, and so is `ref`.

| Prop            | Type                                                                                                    | Default              | Description                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------- |
| `value`         | `number \| null`                                                                                        | -                    | Current progress, from `0` to `max`                                          |
| `max`           | `number`                                                                                                | `100`                | Value at which the task is complete; must be greater than 0                  |
| `getValueLabel` | `(value: number, max: number) => string`                                                                | Percentage, as `60%` | Text announced by screen readers for the current value                       |
| `color`         | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`          | Theme color                                                                  |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`               | Height                                                                       |
| `className`     | `ClassValue`                                                                                            | -                    | Track class; merged with `classNames.root`, which wins when the two conflict |
| `classNames`    | `ProgressClassNames`                                                                                    | -                    | Class for each slot                                                          |

### classNames slots

| Slot        | Element |
| ----------- | ------- |
| `root`      | Track   |
| `indicator` | Bar     |

## Accessibility

- The track has the `progressbar` role. Give it a name with `aria-label` or `aria-labelledby`.
- Color alone does not convey a status such as failure; describe it in text as well.

## Notes

- Without a `value`, the track is empty and the progress is reported as indeterminate. There is no built-in animation for this state.
- A `value` outside `0` to `max` is drawn as empty or full, but it logs an error and is reported as indeterminate. Clamp it before passing it in.
- The bar always fills from left to right, including in right-to-left layouts.
- `ConfigProvider` can set `className`, `classNames`, `color` and `size` for all progress bars through `progress`.
