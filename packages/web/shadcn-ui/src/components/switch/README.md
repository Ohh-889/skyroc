# Switch

English | [简体中文](./README_zh.md)

Turns a single setting on or off, usually with immediate effect. Built on [Radix UI Switch](https://www.radix-ui.com/primitives/docs/components/switch), and styled with `tailwind-variants`.

- **`Switch`**: the complete switch, enough for most cases.
- **`SwitchRoot` / `SwitchThumb`**: compose the track and the thumb yourself when you need full control over the structure.

To select several options, or to accept terms in a form, use [`Checkbox`](../checkbox). To choose one of several options, use [`Radio`](../radio) or [`Segment`](../segment).

## Usage

```tsx
import { Switch } from '@skyroc/web-ui';
import { useState } from 'react';

const Demo = () => {
  const [checked, setChecked] = useState(false);

  return (
    <Switch
      aria-label="Enable notifications"
      checked={checked}
      onCheckedChange={setChecked}
    />
  );
};
```

Use `defaultChecked` if you do not need to control the state.

### Label

`Switch` does not render a label. Add a [`Label`](../label) and link it with `htmlFor`; clicking it also toggles the switch.

```tsx
<div className="flex items-center gap-2">
  <Switch id="notifications" />
  <Label htmlFor="notifications">Enable notifications</Label>
</div>
```

### Colors

`color` sets the track color when the switch is on, and the focus ring. The track is always gray when it is off.

```tsx
<Switch
  defaultChecked
  aria-label="Auto backup"
  color="success"
/>
```

### Sizes

`size` changes the track and the thumb together.

| Size  | Track (width × height) | Thumb |
| ----- | ---------------------- | ----- |
| `xs`  | 28 × 16px              | 12px  |
| `sm`  | 32 × 18px              | 14px  |
| `md`  | 36 × 20px              | 16px  |
| `lg`  | 40 × 22px              | 18px  |
| `xl`  | 44 × 24px              | 20px  |
| `2xl` | 52 × 28px              | 24px  |

### Shape

Set `shape` to `square` for small rounded corners instead of a pill.

```tsx
<Switch
  aria-label="Auto backup"
  shape="square"
/>
```

### Icon in the thumb

`children` is rendered inside the thumb. Keep it small enough to fit, such as an icon.

```tsx
<Switch
  aria-label="Dark mode"
  checked={dark}
  size="lg"
  onCheckedChange={setDark}
>
  {dark ? <Moon className="size-3" /> : <Sun className="size-3" />}
</Switch>
```

### Styling

Use `classNames` to style the track and the thumb. Both have `data-state="checked"` or `data-state="unchecked"`.

```tsx
<Switch
  aria-label="Beta features"
  classNames={{
    root: 'data-[state=checked]:bg-violet-500',
    thumb: 'shadow-none'
  }}
/>
```

### In a form

Set `name` to submit the switch with a native form. Like a checkbox, it submits `value` when it is on, and nothing when it is off.

```tsx
<form>
  <Switch
    aria-label="Subscribe to the newsletter"
    name="newsletter"
    value="yes"
  />
</form>
```

### Compose the parts

Pass the same `size` and `shape` to both parts, since `SwitchThumb` does not read them from `SwitchRoot`.

```tsx
<SwitchRoot
  aria-label="Enable notifications"
  size="lg"
>
  <SwitchThumb size="lg" />
</SwitchRoot>
```

## API

### Switch

Also accepts native `button` attributes. They are passed to the track, and so is `ref`.

| Prop              | Type                                                                                                    | Default     | Description                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------- |
| `checked`         | `boolean`                                                                                               | -           | Whether the switch is on (controlled)                                        |
| `defaultChecked`  | `boolean`                                                                                               | `false`     | Whether the switch is initially on (uncontrolled)                            |
| `onCheckedChange` | `(checked: boolean) => void`                                                                            | -           | Called when the state changes                                                |
| `disabled`        | `boolean`                                                                                               | `false`     | Disable the switch                                                           |
| `required`        | `boolean`                                                                                               | -           | Require the switch to be on before the form can be submitted                 |
| `name`            | `string`                                                                                                | -           | Field name used when submitting a form                                       |
| `value`           | `string`                                                                                                | `'on'`      | Value submitted when the switch is on                                        |
| `children`        | `ReactNode`                                                                                             | -           | Content of the thumb                                                         |
| `color`           | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | Theme color                                                                  |
| `shape`           | `'rounded' \| 'square'`                                                                                 | `'rounded'` | Shape of the track and the thumb                                             |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | Size                                                                         |
| `className`       | `ClassValue`                                                                                            | -           | Track class; merged with `classNames.root`, which wins when the two conflict |
| `classNames`      | `Partial<Record<'root' \| 'thumb', ClassValue>>`                                                        | -           | Class for each slot                                                          |

### classNames slots

| Slot    | Element |
| ------- | ------- |
| `root`  | Track   |
| `thumb` | Thumb   |

### SwitchRoot

Accepts the same props as `Switch`, except `classNames`. Its `children` is the content of the track, so put `SwitchThumb` there.

### SwitchThumb

Also accepts native `span` attributes.

| Prop        | Type                                            | Default     | Description                              |
| ----------- | ----------------------------------------------- | ----------- | ---------------------------------------- |
| `shape`     | `'rounded' \| 'square'`                         | `'rounded'` | Shape; should match that of `SwitchRoot` |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | Size; should match that of `SwitchRoot`  |
| `className` | `ClassValue`                                    | -           | Thumb class                              |

## Accessibility

- The track is a `button` with the `switch` role. Give it a name with a linked `Label`, `aria-label` or `aria-labelledby`.
- Press `Space` or `Enter` to toggle the focused switch.
- Keep the label the same in both states, because screen readers already announce whether the switch is on or off.

## Notes

- `onCheckedChange` receives the new state, not an event.
- `ConfigProvider` can set `className`, `classNames`, `color`, `shape` and `size` for all switches through `switch`.
- Setting `classNames` on a switch replaces the global `classNames` as a whole; the slots are not merged.
- `SwitchRoot` and `SwitchThumb` do not read the `ConfigProvider` settings.
