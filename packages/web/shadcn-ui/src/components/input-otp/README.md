# InputOTP

English | [简体中文](./README_zh.md)

An input for one-time passwords and verification codes, with one box per character. Supports pasting and autofill of SMS codes. Built on [input-otp](https://github.com/guilhermerodz/input-otp) and styled with `tailwind-variants`.

There are two ways to use it:

- **`InputOTP`**: set `inputCount` and the boxes are rendered for you. Suitable for most cases.
- **`InputOtpRoot` / `InputOTPGroup` / `InputOTPSlot` / `InputOTPSeparator`**: compose the parts yourself, for example to split the code into groups.

## Usage

```tsx
import { InputOTP } from '@skyroc/web-ui';

const Demo = () => (
  <InputOTP
    aria-label="Verification code"
    inputCount={6}
    onComplete={code => verifyCode(code)}
  />
);
```

`onComplete` is called when the last box is filled.

### Controlled

`value` is a single string, not an array.

```tsx
const [code, setCode] = useState('');

<InputOTP
  aria-label="Verification code"
  value={code}
  onChange={setCode}
/>;
```

### Restricting characters

Any character is accepted by default; the numeric keyboard shown on mobile does not restrict the input. Use `pattern` to do so. It is checked on every change, so it must also match an incomplete code.

```tsx
<InputOTP
  aria-label="Verification code"
  pattern="^\d+$"
/>
```

For codes that contain letters, also set `inputMode="text"` so that mobile devices show the full keyboard.

```tsx
<InputOTP
  aria-label="Invite code"
  inputMode="text"
  pattern="^[a-zA-Z0-9]+$"
/>
```

### Pasting formatted codes

Use `pasteTransformer` to clean up pasted text, such as `123-456`.

```tsx
<InputOTP
  aria-label="Verification code"
  pasteTransformer={text => text.replace(/\D/g, '')}
  pattern="^\d+$"
/>
```

### Separators

`separator` detaches the boxes and shows a separator between each of them. Use `true` for the default icon, or pass your own text or element.

```tsx
<InputOTP
  separator
  aria-label="Verification code"
/>

<InputOTP
  aria-label="Verification code"
  separator="-"
/>
```

To place a separator only between groups, see [Composing the parts](#composing-the-parts).

### Placeholder

`placeholder` is shown while the value is empty. A single character is repeated in every box; a longer string is spread over the boxes, one character each.

```tsx
<InputOTP
  aria-label="Verification code"
  placeholder="○"
/>
```

### Masking

`mask` shows `●` in place of each character. It only changes the display; the value is unaffected.

```tsx
<InputOTP
  mask
  aria-label="PIN"
  inputCount={4}
/>
```

### Sizes

| Size  | Box  | Font size |
| ----- | ---- | --------- |
| `xs`  | 24px | 10px      |
| `sm`  | 28px | 12px      |
| `md`  | 32px | 14px      |
| `lg`  | 36px | 16px      |
| `xl`  | 40px | 18px      |
| `2xl` | 48px | 20px      |

### Composing the parts

The container has no layout of its own, so set it with `containerClassName`. `maxLength` must match the number of slots. Pass `size` to each group, slot and separator.

```tsx
<InputOtpRoot
  aria-label="Verification code"
  containerClassName="flex items-center gap-2"
  maxLength={6}
>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOtpRoot>
```

`InputOtpRoot` also accepts a `render` function instead of `children`. It receives `slots`, `isFocused` and `isHovering`. Here `placeholder` needs one character per slot.

## API

### InputOTP

Also accepts the native `input` attributes, such as `name`, `disabled` and `autoFocus`. `ref` points to the `input` element.

| Prop                          | Type                                            | Default            | Description                                                               |
| ----------------------------- | ----------------------------------------------- | ------------------ | ------------------------------------------------------------------------- |
| `inputCount`                  | `number`                                        | `6`                | Number of boxes                                                           |
| `value`                       | `string`                                        | -                  | Value, controlled                                                         |
| `defaultValue`                | `string`                                        | -                  | Initial value, uncontrolled                                               |
| `onChange`                    | `(value: string) => void`                       | -                  | Called with the new value, not an event                                   |
| `onComplete`                  | `(value: string) => void`                       | -                  | Called when all boxes are filled                                          |
| `pattern`                     | `string`                                        | -                  | Regular expression the value must match; other input is rejected          |
| `inputMode`                   | `string`                                        | `'numeric'`        | Keyboard shown on mobile devices                                          |
| `pasteTransformer`            | `(pasted: string) => string`                    | -                  | Transforms pasted text                                                    |
| `placeholder`                 | `string`                                        | -                  | Characters shown while the value is empty                                 |
| `mask`                        | `boolean`                                       | `false`            | Show `●` instead of the characters                                        |
| `separator`                   | `ReactNode`                                     | -                  | Separator between the boxes; `true` shows the default icon                |
| `size`                        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`             | Box and font size                                                         |
| `pushPasswordManagerStrategy` | `'increase-width' \| 'none'`                    | `'increase-width'` | Make room for password manager icons so they do not cover the boxes       |
| `containerClassName`          | `string`                                        | -                  | Class of the outer container                                              |
| `className`                   | `ClassValue`                                    | -                  | Class of the hidden `input`; replaces `classNames.root` when both are set |
| `classNames`                  | `InputOTPClassNames`                            | -                  | Class for each slot                                                       |
| `groupProps`                  | `InputOTPGroupProps`                            | -                  | Props passed to `InputOTPGroup`                                           |
| `slotProps`                   | `Omit<InputOTPSlotProps, 'index'>`              | -                  | Props passed to every `InputOTPSlot`                                      |
| `separatorProps`              | `InputOTPSeparatorProps`                        | -                  | Props passed to every `InputOTPSeparator`                                 |

### Parts

| Part                | Main props                                               | Description                               |
| ------------------- | -------------------------------------------------------- | ----------------------------------------- |
| `InputOtpRoot`      | `maxLength`, `value`, `onChange`, `onComplete`, `render` | Container and the hidden `input`          |
| `InputOTPGroup`     | `separate`, `size`                                       | A row of boxes; `separate` adds spacing   |
| `InputOTPSlot`      | `index`, `mask`, `separate`, `size`                      | A box; `separate` gives it its own border |
| `InputOTPSeparator` | `children`, `size`                                       | Separator; shows an icon by default       |

### classNames slots

| Slot        | Element                                        |
| ----------- | ---------------------------------------------- |
| `root`      | The hidden `input` that covers the whole field |
| `group`     | Container for the boxes                        |
| `input`     | Each box                                       |
| `separator` | Each separator                                 |

## Accessibility

- Always provide a name, with `aria-label` or a `Label` linked by `id`. The whole field is a single text input to assistive technology.

## Notes

- To style the outside of the field, such as its margin, use `containerClassName`; `className` applies to the hidden `input`.
- A `className` in `groupProps`, `slotProps` or `separatorProps` replaces the matching `classNames` entry instead of merging with it.
- `className`, `classNames` and `size` can be set for every `InputOTP` through `inputOtp` in `ConfigProvider`.
