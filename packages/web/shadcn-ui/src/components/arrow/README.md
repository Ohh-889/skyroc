# Arrow

English | [简体中文](./README_zh.md)

An SVG arrow that points a floating element at its trigger. Re-exported from Radix UI without any styles.

For a tooltip, popover or hover card, use the `showArrow` prop of [`Tooltip`](../tooltip), [`Popover`](../popover) or [`HoverCard`](../hover-card), which also positions the arrow. Use `Arrow` when you build a floating element yourself.

## Usage

The arrow points down. Set its size with `width` and `height`, and its color with `fill-*`.

```tsx
import { Arrow } from '@skyroc/web-ui';

const Demo = () => (
  <div className="relative w-fit rounded-md bg-primary px-3 py-2 text-primary-foreground">
    Saved
    <Arrow
      aria-hidden
      className="absolute top-full left-1/2 -translate-x-1/2 fill-primary"
      height={6}
      width={12}
    />
  </div>
);
```

### Direction

Rotate the arrow to point it another way.

```tsx
<Arrow className="rotate-180 fill-popover" />
```

## API

### Arrow

Also accepts the other native `<svg>` attributes. `ref` points to the `<svg>` element.

| Prop        | Type               | Default | Description                                              |
| ----------- | ------------------ | ------- | -------------------------------------------------------- |
| `width`     | `number \| string` | `10`    | Width                                                    |
| `height`    | `number \| string` | `5`     | Height                                                   |
| `className` | `string`           | -       | Class of the `<svg>`, also used to set its color         |
| `asChild`   | `boolean`          | `false` | Render the child element instead of the built-in `<svg>` |

## Accessibility

- The arrow is decorative. Add `aria-hidden` so that screen readers skip it.

## Notes

- `Arrow` does not position itself or follow the side of the floating element.
- `viewBox` and `preserveAspectRatio` are fixed, so the arrow stretches to fill `width` and `height`.
- `children` are ignored unless `asChild` is set.
