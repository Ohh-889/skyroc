# Label

English | [简体中文](./README_zh.md)

A caption for a form control. Clicking it focuses or toggles the control. Built on [Radix UI Label](https://www.radix-ui.com/primitives/docs/components/label), and styled with `tailwind-variants`.

In a form, use `FormField`, which renders the label and connects it to the field. [`Checkbox`](../checkbox) and [`Radio`](../radio) can also render their own label.

## Usage

Set `htmlFor` to the `id` of the control.

```tsx
import { Input, Label } from '@skyroc/web-ui';

const Demo = () => (
  <div className="flex flex-col gap-2">
    <Label htmlFor="email">Email</Label>
    <Input
      id="email"
      type="email"
    />
  </div>
);
```

A native control can also be placed inside the label, without `htmlFor` or `id`.

```tsx
<Label className="flex items-center gap-2">
  <input type="checkbox" />
  Remember me
</Label>
```

### Required

`Label` has no prop for required fields. Add the mark yourself, and set `required` on the control so assistive technology knows about it.

```tsx
<Label htmlFor="username">
  Username
  <span
    aria-hidden
    className="ms-1 text-destructive"
  >
    *
  </span>
</Label>
<Input
  required
  id="username"
/>
```

### Disabled

The label fades when the control is disabled, if the control comes **before** it as a sibling and has the `peer` class. `Switch` already has this class.

```tsx
<div className="flex items-center gap-2">
  <Switch
    disabled
    id="notifications"
  />
  <Label htmlFor="notifications">Notifications</Label>
</div>
```

A label placed before its control, as is usual with `Input`, does not fade. Add a class yourself if needed.

```tsx
<Label
  className="opacity-70"
  htmlFor="account"
>
  Account
</Label>
<Input
  disabled
  id="account"
/>
```

### Sizes

`size` changes the text size. Use the same value as the control.

| Size  | Text |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 20px |

## API

### Label

Also accepts the other native `<label>` attributes. `ref` points to the `<label>` element.

| Prop        | Type                                            | Default | Description                                     |
| ----------- | ----------------------------------------------- | ------- | ----------------------------------------------- |
| `htmlFor`   | `string`                                        | -       | `id` of the control                             |
| `children`  | `ReactNode`                                     | -       | Label content                                   |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Text size                                       |
| `asChild`   | `boolean`                                       | `false` | Render the child element instead of a `<label>` |
| `className` | `ClassValue`                                    | -       | Label class                                     |

## Accessibility

- The label is the accessible name of the control, so keep it short and put hints in a separate description.
- `htmlFor` only works with native form elements and components that render one, such as `Input` and `Switch`. For other elements, use `aria-labelledby`.
- With `asChild`, the child must render a `<label>`; other elements are not connected to the control.
- Do not put links or buttons in a label, as clicking them does not reach the control.

## Notes

- Double-clicking the label does not select its text.
- `ConfigProvider` can set `className` and `size` for all `Label` components through `label`. This does not affect the labels rendered by `FormField`, `Checkbox` and `Radio`.
