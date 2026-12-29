# NumberInput

English | [简体中文](./README_zh.md)

A number field with buttons to increase and decrease the value. Supports a range, a step, arrow keys and a clear icon. Built on the native `<input>`, and styled with `tailwind-variants`.

For plain text, use [`Input`](../input). For verification codes, use [`InputOTP`](../input-otp).

## Usage

```tsx
import { NumberInput } from '@skyroc/web-ui';

const Demo = () => (
  <NumberInput
    aria-label="Quantity"
    defaultValue={1}
  />
);
```

The field fills the width of its container.

### Controlled

Use `onValueChange`, which receives the number, or `undefined` when the field is empty. It is called for typing, the buttons, the arrow keys and clearing.

```tsx
const [value, setValue] = useState<number | string | undefined>(1);

<NumberInput
  aria-label="Quantity"
  value={value}
  onValueChange={setValue}
/>;
```

To make the field controlled but empty from the start, pass `''` rather than `undefined`.

### Range and step

```tsx
<NumberInput
  aria-label="Volume"
  defaultValue={50}
  max={100}
  min={0}
  step={5}
/>
```

A button is disabled once the value reaches its limit. When the field is empty, stepping starts from `0`.

`step` only applies to the buttons and arrow keys; typed values are not rounded to it. The range is applied when the input loses focus or Enter is pressed, so `onValueChange` may receive an out-of-range number while the user is typing.

### Centered

`center` centers the value and moves the decrement button to the left.

```tsx
<NumberInput
  center
  aria-label="Quantity"
  defaultValue={1}
/>
```

### Clearable

`clearable` adds a clear icon, shown while the pointer is over the field.

```tsx
<NumberInput
  clearable
  aria-label="Quantity"
  defaultValue={1}
/>
```

The icon is not shown when the field is empty, `disabled` or `readOnly`.

### Icons and extra content

```tsx
<NumberInput
  aria-label="Price"
  decrementIcon={<Icon icon="lucide:arrow-down" />}
  incrementIcon={<Icon icon="lucide:arrow-up" />}
  leading="$"
/>
```

`trailing` is placed after the input and the clear icon, before the buttons.

### Disabled and read-only

```tsx
<NumberInput
  disabled
  aria-label="Quantity"
  defaultValue={1}
/>
```

Both also disable the buttons and arrow keys. A `readOnly` field can still be focused.

### In a form

Inside `FormField`, the label, value and error message are connected automatically. The form stores a string by default, as with `Input`. To store a number, set `trigger` and `validateTrigger` to `onValueChange`.

```tsx
<Form>
  <FormField
    label="Quantity"
    name="quantity"
    trigger="onValueChange"
    validateTrigger="onValueChange"
  >
    <NumberInput />
  </FormField>
</Form>
```

### Sizes

| Size  | Height | Text |
| ----- | ------ | ---- |
| `xs`  | 24px   | 10px |
| `sm`  | 28px   | 12px |
| `md`  | 32px   | 14px |
| `lg`  | 36px   | 16px |
| `xl`  | 40px   | 18px |
| `2xl` | 48px   | 20px |

### Styling

`className` applies to the root, which has the border, background and focus ring. Use `classNames` for the other parts.

```tsx
<NumberInput
  aria-label="Quantity"
  className="w-40"
  classNames={{ control: 'font-medium' }}
/>
```

## API

### NumberInput

Also accepts the other native `<input>` attributes.

| Prop            | Type                                                   | Default     | Description                                                             |
| --------------- | ------------------------------------------------------ | ----------- | ----------------------------------------------------------------------- |
| `value`         | `number \| string`                                     | -           | Value, controlled                                                       |
| `defaultValue`  | `number \| string`                                     | -           | Initial value, uncontrolled                                             |
| `onValueChange` | `(value: number \| string \| undefined) => void`       | -           | Called when the value changes, with a number, or `undefined` when empty |
| `onChange`      | `React.ChangeEventHandler<HTMLInputElement>`           | -           | Native event; called when the user types, steps or clears               |
| `min`           | `number`                                               | -           | Minimum value                                                           |
| `max`           | `number`                                               | -           | Maximum value                                                           |
| `step`          | `number`                                               | `1`         | Amount added or removed by the buttons and arrow keys                   |
| `center`        | `boolean`                                              | `false`     | Center the value between the two buttons                                |
| `clearable`     | `boolean`                                              | `false`     | Show a clear icon on hover                                              |
| `decrementIcon` | `ReactNode`                                            | `<Minus />` | Icon of the decrement button                                            |
| `incrementIcon` | `ReactNode`                                            | `<Plus />`  | Icon of the increment button                                            |
| `leading`       | `ReactNode`                                            | -           | Content before the input                                                |
| `trailing`      | `ReactNode`                                            | -           | Content after the input and the clear icon                              |
| `disabled`      | `boolean`                                              | `false`     | Disable the input and the buttons                                       |
| `readOnly`      | `boolean`                                              | `false`     | Prevent editing; the input can still be focused                         |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`        | `'md'`      | Height, padding and text size                                           |
| `className`     | `ClassValue`                                           | -           | Root class; replaces `classNames.root` when both are set                |
| `classNames`    | `NumberInputClassNames`                                | -           | Class for each slot                                                     |
| `controlProps`  | `Omit<NumberInputControlProps, 'onChange' \| 'value'>` | -           | Extra attributes for the native `<input>`                               |

`ref` points to the native `<input>`. Other props, including `style` and `data-*`, are also passed to it rather than to the root.

### classNames slots

| Slot        | Element                                  |
| ----------- | ---------------------------------------- |
| `root`      | Container with the border and focus ring |
| `control`   | Native `<input>`                         |
| `clearable` | Clear icon                               |
| `decrement` | Decrement button                         |
| `increment` | Increment button                         |

## Accessibility

- Give every input a name: use `FormField`, a `<label>` with a matching `id`, or `aria-label`.
- The input has the `spinbutton` role. The buttons are named "Decrement" and "Increment" and are skipped by the Tab key; keyboard users change the value with the arrow keys.
- The clear icon only responds to the pointer.

| Key         | Action                       |
| ----------- | ---------------------------- |
| `ArrowUp`   | Increase the value by `step` |
| `ArrowDown` | Decrease the value by `step` |
| `Enter`     | Apply the range              |
| `Escape`    | Remove focus from the input  |

## Notes

- The mobile keyboard has a decimal point, but may not have a minus sign. Set `inputMode="text"` if negative numbers are expected.
- Call `event.preventDefault()` in `onKeyDown` to turn off the built-in keys.
- `ConfigProvider` can set `center`, `className`, `classNames` and `size` for all number inputs through `numberInput`.
