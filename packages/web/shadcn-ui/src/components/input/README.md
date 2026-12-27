# Input

English | [简体中文](./README_zh.md)

A single-line text field with optional content on either side and a clear icon. Built on the native `<input>`, and styled with `tailwind-variants`.

For passwords, use [`Password`](../password). For numbers with step buttons, use [`NumberInput`](../number-input). For multiple lines, use [`Textarea`](../textarea). To attach buttons or text blocks to a field, use [`InputGroup`](../input-group).

## Usage

```tsx
import { Input } from '@skyroc/web-ui';

const Demo = () => (
  <Input
    aria-label="Email"
    placeholder="name@example.com"
    type="email"
  />
);
```

The field fills the width of its container. Native `<input>` attributes such as `type`, `maxLength` and `autoComplete` are passed to the input.

### Controlled

```tsx
const [value, setValue] = useState('');

<Input
  aria-label="Name"
  value={value}
  onChange={event => setValue(event.target.value)}
/>;
```

### Leading and trailing content

```tsx
<Input
  aria-label="Search"
  leading={<Icon icon="lucide:search" />}
  placeholder="Search"
  trailing={<Icon icon="lucide:mic" />}
/>
```

### Clearable

`clearable` adds a clear icon, shown while the pointer is over the field.

```tsx
<Input
  clearable
  aria-label="Name"
  defaultValue="Skyroc"
/>
```

Clearing calls `onChange` with an empty value. The icon is not shown when the input is `disabled` or `readOnly`.

### Disabled and read-only

```tsx
<Input
  disabled
  aria-label="Account"
  defaultValue="skyroc"
/>
```

`readOnly` also disables the native input: it cannot be focused, and its value is not included when a form is submitted natively.

### In a form

Inside `FormField`, the label, value and error message are connected automatically.

```tsx
<Form>
  <FormField
    label="Username"
    name="username"
  >
    <Input />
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

`size` replaces the native `size` attribute. Set the width with a class instead.

### Styling

`className` applies to the root, which has the border, background and focus ring. Use `classNames` for the other parts.

```tsx
<Input
  aria-label="Name"
  className="w-80"
  classNames={{ control: 'text-center' }}
/>
```

## API

### Input

Also accepts the other native `<input>` attributes.

| Prop           | Type                                            | Default | Description                                              |
| -------------- | ----------------------------------------------- | ------- | -------------------------------------------------------- |
| `value`        | `string \| number \| readonly string[]`         | -       | Value, controlled                                        |
| `defaultValue` | `string \| number \| readonly string[]`         | -       | Initial value, uncontrolled                              |
| `onChange`     | `React.ChangeEventHandler<HTMLInputElement>`    | -       | Called when the user types or clears the input           |
| `leading`      | `ReactNode`                                     | -       | Content before the input                                 |
| `trailing`     | `ReactNode`                                     | -       | Content after the input and the clear icon               |
| `clearable`    | `boolean`                                       | `false` | Show a clear icon on hover, unless disabled or read-only |
| `disabled`     | `boolean`                                       | `false` | Disable the input                                        |
| `readOnly`     | `boolean`                                       | `false` | Prevent editing; also disables the native input          |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Height, padding and text size                            |
| `className`    | `ClassValue`                                    | -       | Root class; replaces `classNames.root` when both are set |
| `classNames`   | `InputClassNames`                               | -       | Class for each slot                                      |

`ref` points to the native `<input>`. Other props, including `style` and `data-*`, are also passed to it rather than to the root.

### classNames slots

| Slot        | Element                                  |
| ----------- | ---------------------------------------- |
| `root`      | Container with the border and focus ring |
| `control`   | Native `<input>`                         |
| `clearable` | Clear icon                               |

`InputClassNames` also has a `visible` slot, which `Input` does not use.

## Accessibility

- Give every input a name: use `FormField`, a `<label>` with a matching `id`, or `aria-label`. A placeholder is not a replacement for a label.
- The clear icon only responds to the pointer. It cannot be focused and is not announced by screen readers.
- Icons in `leading` and `trailing` are not part of the input's name.

## Notes

- Spell checking and auto-correction are off by default. Set `spellCheck` and `autoCorrect` to turn them on.
- `ConfigProvider` can set `className` and `size` for all inputs through `input`.
