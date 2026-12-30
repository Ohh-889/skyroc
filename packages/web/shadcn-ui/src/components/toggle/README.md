# Toggle

English | [简体中文](./README_zh.md)

A button that stays pressed until it is clicked again, such as bold in a text editor. Built on [Radix UI Toggle](https://www.radix-ui.com/primitives/docs/components/toggle), and styled with `tailwind-variants`.

For a set of related toggles, use [`ToggleGroup`](../toggle-group). To turn a setting on or off, use [`Switch`](../switch). For an action that has no pressed state, use [`Button`](../button).

## Usage

```tsx
import { Toggle } from '@skyroc/web-ui';
import { Bold } from 'lucide-react';
import { useState } from 'react';

const Demo = () => {
  const [pressed, setPressed] = useState(false);

  return (
    <Toggle
      aria-label="Bold"
      pressed={pressed}
      onPressedChange={setPressed}
    >
      <Bold className="size-4" />
    </Toggle>
  );
};
```

Use `defaultPressed` if you do not need to control the state.

### Variants

`variant` can be `ghost` or `outline`. `outline` adds a border and a shadow, so the button is easier to recognize when it stands alone.

```tsx
<Toggle variant="outline">Show grid</Toggle>
```

### Sizes

`size` changes the height, horizontal padding and text size. It does not change the size of icons.

| Size  | Height | Horizontal padding |
| ----- | ------ | ------------------ |
| `xs`  | 24px   | 6px                |
| `sm`  | 28px   | 8px                |
| `md`  | 32px   | 16px               |
| `lg`  | 36px   | 24px               |
| `xl`  | 40px   | 32px               |
| `2xl` | 48px   | 40px               |

For a square icon button, set the width and remove the padding.

```tsx
<Toggle
  aria-label="Bold"
  className="w-8 px-0"
>
  <Bold className="size-4" />
</Toggle>
```

### Icon and text

There is no built-in gap between an icon and text. Add one with `className`.

```tsx
<Toggle className="gap-2">
  <Bold className="size-4" />
  Bold
</Toggle>
```

### Styling

The button has `data-state="on"` when pressed and `data-state="off"` otherwise. Use it to style each state.

```tsx
<Toggle
  aria-label="Favorite"
  className="data-[state=on]:bg-warning/10 data-[state=on]:text-warning data-[state=on]:hover:bg-warning/20"
>
  <Star className="size-4" />
</Toggle>
```

## API

### Toggle

Also accepts native `button` attributes. They are passed to the button, and so is `ref`.

| Prop              | Type                                            | Default   | Description                                                                |
| ----------------- | ----------------------------------------------- | --------- | -------------------------------------------------------------------------- |
| `pressed`         | `boolean`                                       | -         | Whether the button is pressed (controlled)                                 |
| `defaultPressed`  | `boolean`                                       | `false`   | Whether the button is initially pressed (uncontrolled)                     |
| `onPressedChange` | `(pressed: boolean) => void`                    | -         | Called when the pressed state changes                                      |
| `disabled`        | `boolean`                                       | `false`   | Disable the button                                                         |
| `variant`         | `'ghost' \| 'outline'`                          | `'ghost'` | Visual style                                                               |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`    | Size                                                                       |
| `asChild`         | `boolean`                                       | `false`   | Render the child element instead of a `button`, merging props and behavior |
| `className`       | `ClassValue`                                    | -         | Class of the button                                                        |

## Accessibility

- The button has `aria-pressed`, so screen readers announce whether it is pressed.
- When it only contains an icon, give it a name with `aria-label`.
- Keep the name the same in both states. For example, use "Mute" rather than switching between "Mute" and "Unmute".
- Press `Space` or `Enter` to toggle the focused button.

## Notes

- `onPressedChange` receives the new state, not an event.
- `Toggle` is not a form field, and its state is not submitted with a form. Use [`Switch`](../switch) or [`Checkbox`](../checkbox) instead.
- `ConfigProvider` can set `className`, `size` and `variant` for all toggles through `toggle`. These settings do not apply to `ToggleGroup`.
