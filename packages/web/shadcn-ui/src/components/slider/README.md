# Slider

English | [简体中文](./README_zh.md)

Lets users pick a value or a range by dragging along a track, such as volume or a price range. Built on [Radix UI Slider](https://www.radix-ui.com/primitives/docs/components/slider) and styled with `tailwind-variants`.

To enter an exact number, use [`NumberInput`](../number-input). To show progress without interaction, use [`Progress`](../progress).

## Usage

```tsx
import { Slider } from '@skyroc/web-ui';

const Demo = () => (
  <Slider
    defaultValue={[40]}
    thumbProps={{ 'aria-label': 'Volume' }}
  />
);
```

The value is always an array, even with a single thumb. The slider fills the width of its container. Without a value, it starts with one thumb at `min`.

### Controlled

`onValueChange` is called continuously while dragging. To act only when the user finishes, such as sending a request, use `onValueCommit`.

```tsx
const [value, setValue] = useState([35]);

<Slider
  thumbProps={{ 'aria-label': 'Volume' }}
  value={value}
  onValueChange={setValue}
  onValueCommit={save}
/>;
```

### Range

One thumb is rendered for each number in the array. Pass the numbers in ascending order.

```tsx
<Slider
  defaultValue={[25, 75]}
  minStepsBetweenThumbs={1}
  step={5}
/>
```

`minStepsBetweenThumbs` keeps the thumbs apart, counted in steps. With `1` and a `step` of `5`, the values differ by at least 5.

### Vertical

The slider fills the height of its container and is at least 160px tall.

```tsx
<div className="h-60">
  <Slider
    defaultValue={[60]}
    orientation="vertical"
    thumbProps={{ 'aria-label': 'Volume' }}
  />
</div>
```

### Disabled

```tsx
<Slider
  disabled
  defaultValue={[40]}
  thumbProps={{ 'aria-label': 'Volume' }}
/>
```

### In a form

Inside `FormField`, set `trigger="onValueChange"`. The field label is not linked to the thumb, so set `aria-label` as well.

```tsx
<Form>
  <FormField
    initialValue={[40]}
    label="Volume"
    name="volume"
    trigger="onValueChange"
  >
    <Slider thumbProps={{ 'aria-label': 'Volume' }} />
  </FormField>
</Form>
```

Without an initial value, the thumb is shown at `min` but the field stays empty until the user moves it, so a required field fails validation. To submit `min` by default, set it as `initialValue`.

In a native form, set `name` to include the value in the submission. With several thumbs, each value is submitted as `name[]`.

### Colors

`color` sets the range and the thumb border. The track uses the same color at 20% opacity.

```tsx
<Slider
  color="success"
  defaultValue={[40]}
  thumbProps={{ 'aria-label': 'Volume' }}
/>
```

### Sizes

| Size  | Track thickness | Thumb |
| ----- | --------------- | ----- |
| `xs`  | 5px             | 16px  |
| `sm`  | 6px             | 18px  |
| `md`  | 8px             | 20px  |
| `lg`  | 10px            | 22px  |
| `xl`  | 12px            | 24px  |
| `2xl` | 14px            | 28px  |

In `xs` and `sm`, the area that responds to the pointer extends 8px beyond the thumb on each side.

### Styling

`className` applies to the root. Use `classNames` for the other parts.

```tsx
<Slider
  className="max-w-80"
  classNames={{
    range: 'bg-carbon',
    thumb: 'border-carbon',
    track: 'bg-carbon/15'
  }}
  defaultValue={[55]}
  thumbProps={{ 'aria-label': 'Volume' }}
/>
```

### Composition

Compose the parts yourself when the thumbs need different props. Render one `SliderThumb` for each value. `color` and `size` are not shared through context, so pass them to each part that accepts them.

```tsx
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from '@skyroc/web-ui';

<SliderRoot
  defaultValue={[20, 80]}
  size="lg"
>
  <SliderTrack
    color="info"
    size="lg"
  >
    <SliderRange color="info" />
  </SliderTrack>
  <SliderThumb
    aria-label="Lowest price"
    color="info"
    size="lg"
  />
  <SliderThumb
    aria-label="Highest price"
    color="info"
    size="lg"
  />
</SliderRoot>;
```

## API

### Slider

Also accepts the other Radix `Slider.Root` props, except `children`. They are passed to the root, and so is `ref`.

| Prop                    | Type                                                                                                    | Default        | Description                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `value`                 | `number[]`                                                                                              | -              | Current values (controlled)                                         |
| `defaultValue`          | `number[]`                                                                                              | `[min]`        | Initial values (uncontrolled)                                       |
| `onValueChange`         | `(value: number[]) => void`                                                                             | -              | Called whenever a value changes, including while dragging           |
| `onValueCommit`         | `(value: number[]) => void`                                                                             | -              | Called when a drag ends with a new value, or a key press changes it |
| `min`                   | `number`                                                                                                | `0`            | Minimum value                                                       |
| `max`                   | `number`                                                                                                | `100`          | Maximum value                                                       |
| `step`                  | `number`                                                                                                | `1`            | Interval between values                                             |
| `minStepsBetweenThumbs` | `number`                                                                                                | `0`            | Minimum number of steps between thumbs                              |
| `orientation`           | `'horizontal' \| 'vertical'`                                                                            | `'horizontal'` | Direction of the track                                              |
| `inverted`              | `boolean`                                                                                               | `false`        | Swap the ends of the track                                          |
| `disabled`              | `boolean`                                                                                               | `false`        | Disable the slider                                                  |
| `name`                  | `string`                                                                                                | -              | Field name in a native form                                         |
| `color`                 | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`    | Theme color                                                         |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`         | Track thickness and thumb size                                      |
| `className`             | `ClassValue`                                                                                            | -              | Root class; replaces `classNames.root` when both are set            |
| `classNames`            | `SliderClassNames`                                                                                      | -              | Class for each slot                                                 |
| `trackProps`            | `SliderTrackProps`                                                                                      | -              | Props passed to `SliderTrack`                                       |
| `rangeProps`            | `SliderRangeProps`                                                                                      | -              | Props passed to `SliderRange`                                       |
| `thumbProps`            | `SliderThumbProps`                                                                                      | -              | Props passed to every `SliderThumb`                                 |

A `className` in `trackProps`, `rangeProps` or `thumbProps` replaces the matching `classNames` slot.

### Subcomponents

Each one also accepts the props of the matching Radix part.

| Subcomponent  | Description                                           |
| ------------- | ----------------------------------------------------- |
| `SliderRoot`  | Root; accepts `size` and `className`                  |
| `SliderTrack` | Track; accepts `color`, `size` and `className`        |
| `SliderRange` | Selected part; accepts `color` and `className`        |
| `SliderThumb` | Draggable thumb; accepts `color`, `size`, `className` |

### classNames slots

| Slot    | Element                    |
| ------- | -------------------------- |
| `root`  | Root container             |
| `track` | Track                      |
| `range` | Selected part of the track |
| `thumb` | Every thumb                |

## Accessibility

- Each thumb has the `slider` role. Name a single thumb with `aria-label` or `aria-labelledby` in `thumbProps`; set on `Slider`, they go to the root and do not name the thumb.
- Two thumbs are named "Minimum" and "Maximum" by default. A name in `thumbProps` replaces both with the same text, so use [composition](#composition) to name them separately.

| Key                       | Action                          |
| ------------------------- | ------------------------------- |
| `ArrowRight` / `ArrowUp`  | Increase by one step            |
| `ArrowLeft` / `ArrowDown` | Decrease by one step            |
| `PageUp` / `PageDown`     | Increase / decrease by 10 steps |
| `Shift` + arrow key       | Move by 10 steps                |
| `Home` / `End`            | Move to `min` / `max`           |

## Notes

- In right-to-left layouts, a horizontal slider starts from the right and `ArrowLeft` / `ArrowRight` are swapped. The direction comes from `dir`, or `direction` on `ConfigProvider`.
- The value is not displayed. Render it yourself when users need to see it.
- `ConfigProvider` can set `className`, `classNames`, `color` and `size` for all sliders through `slider`.
