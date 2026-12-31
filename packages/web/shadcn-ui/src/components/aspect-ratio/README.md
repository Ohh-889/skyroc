# AspectRatio

English | [简体中文](./README_zh.md)

Keeps its content at a fixed aspect ratio. The width follows the parent, and the height is calculated from it. Built on [Radix UI Aspect Ratio](https://www.radix-ui.com/primitives/docs/components/aspect-ratio).

## Usage

Make the content fill the container, and use `object-cover` so that images are cropped instead of stretched.

```tsx
import { AspectRatio } from '@skyroc/web-ui';

const Demo = () => (
  <div className="w-80">
    <AspectRatio
      className="overflow-hidden rounded-md"
      ratio={16 / 9}
    >
      <img
        alt="Mountain lake"
        className="size-full object-cover"
        src="/lake.jpg"
      />
    </AspectRatio>
  </div>
);
```

### Video

```tsx
<AspectRatio ratio={16 / 9}>
  <iframe
    allowFullScreen
    className="size-full"
    src="https://www.youtube.com/embed/VIDEO_ID"
    title="Product tour"
  />
</AspectRatio>
```

## API

### AspectRatio

Also accepts the other native `<div>` attributes. `ref` points to the inner `<div>` that holds the content.

| Prop        | Type         | Default | Description                  |
| ----------- | ------------ | ------- | ---------------------------- |
| `ratio`     | `number`     | `1`     | Width divided by height      |
| `className` | `ClassValue` | -       | Class of the inner container |

## Accessibility

- The container has no role. Give images an `alt` and iframes a `title`.

## Notes

- The content is not resized for you. Add `size-full` to it.
- The outer element always takes the full width of its parent, and `className` does not reach it. Set the width on a parent element. In a flex row, that parent also needs a width of its own.
- The container is absolutely positioned, so `position`, `top`, `right`, `bottom` and `left` in `style` are overridden, and content that is too tall overflows. Add `overflow-hidden` or `overflow-auto` when needed.
- `ConfigProvider` can only set `className` for all `AspectRatio` components, through `aspectRatio`.
