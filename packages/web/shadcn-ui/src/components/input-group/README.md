# InputGroup

English | [简体中文](./README_zh.md)

Combines an input or textarea with icons, text and buttons inside one border. Styled with `tailwind-variants`.

- **`InputGroup`**: the bordered container.
- **`InputGroupInput` / `InputGroupTextarea`**: the control. Use one per group.
- **`InputGroupAddon`**: holds the content placed around the control.
- **`InputGroupText` / `InputGroupButton`**: text and buttons for use inside an addon.

If you only need an icon in a single-line input, the `leading` and `trailing` props of [`Input`](../input) are shorter.

## Usage

```tsx
import { InputGroup, InputGroupAddon, InputGroupInput } from '@skyroc/web-ui';
import { Search } from 'lucide-react';

const Demo = () => (
  <InputGroup>
    <InputGroupInput
      aria-label="Search"
      placeholder="Search..."
    />
    <InputGroupAddon>
      <Search />
    </InputGroupAddon>
  </InputGroup>
);
```

Addons are placed at the start by default. The control and addons must be direct children of `InputGroup`. Icons without a `size-*` class follow the text size.

Clicking an addon focuses the control, unless the click is on a button.

### Position

Set `align` on the addon. It decides the visual position, so the order in JSX does not matter for layout.

| `align`        | Position                                       |
| -------------- | ---------------------------------------------- |
| `inline-start` | Before the control, on the same line (default) |
| `inline-end`   | After the control, on the same line            |
| `block-start`  | On its own row above the control               |
| `block-end`    | On its own row below the control               |

```tsx
<InputGroup>
  <InputGroupInput
    aria-label="Website"
    placeholder="example"
  />
  <InputGroupAddon>
    <InputGroupText>https://</InputGroupText>
  </InputGroupAddon>
  <InputGroupAddon align="inline-end">
    <InputGroupText>.com</InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### Button

```tsx
<InputGroup>
  <InputGroupInput
    aria-label="Search"
    placeholder="Search..."
  />
  <InputGroupAddon align="inline-end">
    <InputGroupButton onClick={() => console.log('search')}>Search</InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

`InputGroupButton` is a small ghost [`Button`](../button). Its `type` is `'button'`, so set `type="submit"` to submit a form.

### Textarea

`InputGroupTextarea` grows with its content in browsers that support `field-sizing`. Limit its height with `max-h-*`. A `block-end` addon works well as a toolbar.

```tsx
const [value, setValue] = useState('');

<InputGroup>
  <InputGroupTextarea
    aria-label="Message"
    className="max-h-40"
    maxLength={280}
    placeholder="Ask anything..."
    value={value}
    onChange={event => setValue(event.target.value)}
  />
  <InputGroupAddon align="block-end">
    <InputGroupText>{value.length} / 280</InputGroupText>
    <InputGroupButton
      className="ms-auto"
      color="primary"
      disabled={!value}
      variant="solid"
    >
      Send
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>;
```

### Invalid and disabled

Set `aria-invalid` on the control to give the group a red border.

```tsx
<InputGroup>
  <InputGroupInput
    aria-invalid
    aria-label="Email"
    type="email"
  />
  <InputGroupAddon>
    <Mail />
  </InputGroupAddon>
</InputGroup>
```

`disabled` on the control only disables the control. Disable the buttons in the group separately.

### Sizes

| Size  | Min height | Text |
| ----- | ---------- | ---- |
| `xs`  | 24px       | 10px |
| `sm`  | 28px       | 12px |
| `md`  | 32px       | 14px |
| `lg`  | 36px       | 16px |
| `xl`  | 40px       | 18px |
| `2xl` | 48px       | 20px |

Set `size` on `InputGroup`. It controls the height, text size and padding of the whole group. It does not change `InputGroupButton`, or the gap between items in an addon; set `size` on those separately.

```tsx
<InputGroup size="lg">
  <InputGroupInput aria-label="Amount" />
  <InputGroupAddon>
    <InputGroupText>$</InputGroupText>
  </InputGroupAddon>
  <InputGroupAddon align="inline-end">
    <InputGroupButton size="sm">Max</InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

### Styling

Each part has its own `className`; there is no `classNames` prop.

```tsx
<InputGroup className="max-w-80 rounded-full">
  <InputGroupInput
    aria-label="Search"
    className="font-medium"
  />
  <InputGroupAddon className="text-primary">
    <Search />
  </InputGroupAddon>
</InputGroup>
```

## API

### InputGroup

Also accepts native `div` attributes.

| Prop        | Type                                            | Default | Description                                |
| ----------- | ----------------------------------------------- | ------- | ------------------------------------------ |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Height, text size and padding of the group |
| `className` | `ClassValue`                                    | -       | Container class                            |

### InputGroupAddon

Also accepts native `div` attributes.

| Prop        | Type                                                             | Default          | Description                        |
| ----------- | ---------------------------------------------------------------- | ---------------- | ---------------------------------- |
| `align`     | `'inline-start' \| 'inline-end' \| 'block-start' \| 'block-end'` | `'inline-start'` | Position relative to the control   |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                  | `'md'`           | Gap between the items in the addon |
| `className` | `ClassValue`                                                     | -                | Addon class                        |

### InputGroupButton

Accepts all `Button` props, with these defaults:

| Prop      | Default    |
| --------- | ---------- |
| `variant` | `'ghost'`  |
| `color`   | `'accent'` |
| `size`    | `'xs'`     |
| `shadow`  | `'none'`   |
| `type`    | `'button'` |

### Other parts

`InputGroupInput`, `InputGroupTextarea` and `InputGroupText` accept the native attributes of `input`, `textarea` and `span`, plus `className`. The native `size` attribute of `input` is not supported.

## Accessibility

- Give the control a label with `<label>` or `aria-label`. Text in an addon is not used as its label.
- Give icon-only buttons an `aria-label`.
- Screen readers and the `Tab` key follow the order in JSX, not the visual order. Put a button that comes before the control visually before it in JSX too.
- The group and its addons have `role="group"`. Set `aria-label` on `InputGroup` to name the group.

## Notes

- `align` follows the reading direction: in RTL, `inline-start` is on the right.
- The focus ring appears around the whole group when the control is focused. Buttons show their own ring.
- `ConfigProvider` can set `className` and `size` for all `InputGroup` components through `inputGroup`.
