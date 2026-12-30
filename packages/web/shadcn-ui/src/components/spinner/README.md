# Spinner

English | [简体中文](./README_zh.md)

A spinning icon that shows an action is in progress, such as saving or submitting. Built on the `Loader2` icon from [Lucide](https://lucide.dev/icons/loader-circle), and styled with `tailwind-variants`.

When the progress is known, use [`Progress`](../progress). For content that is still loading, use [`Skeleton`](../skeleton).

## Usage

```tsx
import { Spinner } from '@skyroc/web-ui';

const Demo = () => <Spinner />;
```

`Spinner` has no loading state of its own. Render it only while the action is running.

```tsx
{
  isSaving && <Spinner />;
}
```

### Sizes

`size` changes the width and height.

| Size  | Width and height |
| ----- | ---------------- |
| `xs`  | 12px             |
| `sm`  | 14px             |
| `md`  | 16px             |
| `lg`  | 20px             |
| `xl`  | 24px             |
| `2xl` | 28px             |

For any other size, use `className`, such as `size-10`.

### Colors

The icon inherits the text color. Set `text-*` to change it; there is no `color` prop.

```tsx
<Spinner className="text-primary" />
```

### With text

When the text next to it already describes the state, add `aria-hidden` so that it is not announced twice.

```tsx
<div
  className="flex items-center gap-2"
  role="status"
>
  <Spinner aria-hidden />
  <span>Saving...</span>
</div>
```

### In a button

[`Button`](../button) has a `loading` prop that shows a spinning icon and disables the button. Use `Spinner` when you need to change its size or position, for example to put it after the text.

```tsx
<Button
  disabled
  trailing={<Spinner aria-hidden />}
>
  Saving...
</Button>
```

## API

### Spinner

Also accepts native `svg` attributes and Lucide icon props such as `strokeWidth`, except `color`. They are passed to the `svg` element, and so is `ref`.

| Prop         | Type                                            | Default     | Description                                   |
| ------------ | ----------------------------------------------- | ----------- | --------------------------------------------- |
| `size`       | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | Width and height                              |
| `className`  | `ClassValue`                                    | -           | Class of the icon, also used to set its color |
| `aria-label` | `string`                                        | `'Loading'` | Name read by screen readers                   |

## Accessibility

- The icon has the `status` role and is named `Loading`. Use `aria-label` to translate the name or make it more specific.
- Screen readers may not announce a status that is added to the page together with its content. When the announcement matters, keep a `role="status"` element on the page and update the text inside it.
- The animation does not respond to the reduced motion setting. Add `motion-reduce:animate-none` to stop it.

## Notes

- `size` only accepts the values above, not a number as in Lucide icons.
- `ConfigProvider` can set `className` and `size` for all spinners through `spinner`. The spinning icon built into `Button` is not a `Spinner`, so it is not affected.
