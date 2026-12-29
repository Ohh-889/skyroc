# Password

English | [简体中文](./README_zh.md)

A password field with a button to show or hide the value. Built on [`Input`](../input), and supports its sizes, side content and clear icon.

For one-time codes and PINs with one box per character, use [`InputOTP`](../input-otp).

## Usage

```tsx
import { Password } from '@skyroc/web-ui';

const Demo = () => (
  <Password
    aria-label="Password"
    autoComplete="current-password"
    placeholder="Enter your password"
  />
);
```

The value is hidden at first. Set `defaultVisible` to show it instead.

### Controlled

```tsx
const [value, setValue] = useState('');

<Password
  aria-label="Password"
  value={value}
  onChange={event => setValue(event.target.value)}
/>;
```

### Controlled visibility

`visible` and `onVisibleChange` control whether the value is shown. For example, one button can show or hide two fields together.

```tsx
const [visible, setVisible] = useState(false);

<Password
  aria-label="New password"
  autoComplete="new-password"
  visible={visible}
  onVisibleChange={setVisible}
/>
<Password
  aria-label="Confirm password"
  autoComplete="new-password"
  visible={visible}
  onVisibleChange={setVisible}
/>
```

### Autofill

`autoComplete` is `'off'` by default. Set it to `current-password` on sign-in forms, and to `new-password` on sign-up and change-password forms, so password managers can fill in or suggest a password.

### Custom icons

The icon shows the current state: `hiddenIcon` while the value is hidden, `visibleIcon` while it is shown.

```tsx
import { Lock, LockOpen } from 'lucide-react';

<Password
  aria-label="Password"
  hiddenIcon={<Lock className="size-1em" />}
  visibleIcon={<LockOpen className="size-1em" />}
/>;
```

### Clearable

`clearable` adds a clear icon, shown while the pointer is over the field. Clearing calls `onChange` with an empty value.

```tsx
<Password
  clearable
  aria-label="Password"
/>
```

### Disabled

```tsx
<Password
  disabled
  aria-label="Password"
  defaultValue="abc123"
/>
```

The show/hide button is disabled too. With `readOnly`, it still works, so the value can be checked.

### Button label

The show/hide button is named `Show password` or `Hide password` for screen readers. Use `showLabel` and `hideLabel` to translate it.

```tsx
<Password
  aria-label="Contraseña"
  hideLabel="Ocultar contraseña"
  showLabel="Mostrar contraseña"
/>
```

### In a form

Inside `FormField`, the label, value and error message are connected automatically.

```tsx
<Form>
  <FormField
    label="Password"
    name="password"
  >
    <Password autoComplete="current-password" />
  </FormField>
</Form>
```

### Sizes

`size` accepts `xs`, `sm`, `md`, `lg`, `xl` and `2xl`. The heights and text sizes are the same as [`Input`](../input/README.md#sizes).

## API

### Password

Also accepts the other [`Input`](../input/README.md#api) props and native `<input>` attributes, except `type`, which follows the visibility. `ref` points to the native `<input>`.

| Prop              | Type                                            | Default           | Description                                              |
| ----------------- | ----------------------------------------------- | ----------------- | -------------------------------------------------------- |
| `value`           | `string \| number \| readonly string[]`         | -                 | Value, controlled                                        |
| `defaultValue`    | `string \| number \| readonly string[]`         | -                 | Initial value, uncontrolled                              |
| `onChange`        | `React.ChangeEventHandler<HTMLInputElement>`    | -                 | Called when the user types or clears the input           |
| `visible`         | `boolean`                                       | -                 | Whether the value is shown, controlled                   |
| `defaultVisible`  | `boolean`                                       | `false`           | Whether the value is shown at first, uncontrolled        |
| `onVisibleChange` | `(visible: boolean) => void`                    | -                 | Called when the show/hide button is clicked              |
| `hiddenIcon`      | `ReactNode`                                     | `<EyeOff />`      | Button icon while the value is hidden                    |
| `visibleIcon`     | `ReactNode`                                     | `<Eye />`         | Button icon while the value is shown                     |
| `showLabel`       | `string`                                        | `'Show password'` | Accessible name of the button while the value is hidden  |
| `hideLabel`       | `string`                                        | `'Hide password'` | Accessible name of the button while the value is shown   |
| `autoComplete`    | `string`                                        | `'off'`           | Browser autofill hint                                    |
| `leading`         | `ReactNode`                                     | -                 | Content before the input                                 |
| `trailing`        | `ReactNode`                                     | -                 | Content between the clear icon and the show/hide button  |
| `clearable`       | `boolean`                                       | `false`           | Show a clear icon on hover, unless disabled or read-only |
| `disabled`        | `boolean`                                       | `false`           | Disable the input and the show/hide button               |
| `readOnly`        | `boolean`                                       | `false`           | Prevent editing; also disables the native input          |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`            | Height, padding and text size                            |
| `className`       | `ClassValue`                                    | -                 | Root class; replaces `classNames.root` when both are set |
| `classNames`      | `InputClassNames`                               | -                 | Class for each slot                                      |

### classNames slots

| Slot        | Element                                  |
| ----------- | ---------------------------------------- |
| `root`      | Container with the border and focus ring |
| `control`   | Native `<input>`                         |
| `clearable` | Clear icon                               |
| `visible`   | Show/hide button                         |

## Accessibility

- Give every field a name: use `FormField`, a `<label>` with a matching `id`, or `aria-label`. A placeholder is not a replacement for a label.
- The show/hide button can be focused and used with the keyboard. Set `showLabel` and `hideLabel` to match the language of the page.
- The clear icon only responds to the pointer. It cannot be focused and is not announced by screen readers.

## Notes

- `ConfigProvider` can set `className`, `classNames`, `clearable`, `hiddenIcon`, `hideLabel`, `showLabel`, `size` and `visibleIcon` for all password fields through `password`. The `input` config does not apply to `Password`.
