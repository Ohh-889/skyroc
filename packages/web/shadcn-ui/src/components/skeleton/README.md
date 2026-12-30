# Skeleton

English | [简体中文](./README_zh.md)

Placeholder shapes shown while content is loading. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Skeleton`**: a single block. Set its size and shape yourself to match the content.
- **`SkeletonContainer`**: wraps your existing layout and generates the placeholders from it while `loading` is `true`.

To show that an action is in progress, use [`Spinner`](../spinner). When the progress is known, use [`Progress`](../progress). When there is nothing to show, use [`Empty`](../empty).

## Usage

```tsx
import { Skeleton } from '@skyroc/web-ui';

const Demo = () => (
  <div className="flex items-center gap-4">
    <Skeleton className="size-12 rounded-full" />
    <div className="space-y-2">
      <Skeleton className="h-4 w-60" />
      <Skeleton className="h-4 w-40" />
    </div>
  </div>
);
```

`Skeleton` has no height of its own, so always set one with `className`.

To replace a single element, wrap it and set `loading`. When `loading` is `false`, only `children` is rendered.

```tsx
<Skeleton
  className="h-5 w-32"
  loading={isLoading}
>
  <span>{user?.name}</span>
</Skeleton>
```

### Generate from a layout

`SkeletonContainer` replaces the content with placeholders while `loading` is `true`, and renders `children` when it is `false`.

```tsx
<SkeletonContainer loading={isLoading}>
  <div className="flex items-center gap-4">
    <img
      alt=""
      className="size-12 rounded-full"
      src={user?.avatar}
    />
    <div>
      <h3>{user?.name}</h3>
      <p>{user?.bio}</p>
    </div>
  </div>
</SkeletonContainer>
```

`children` is still evaluated while loading, so guard against missing data, for example with `user?.name`. Lists need placeholder items, because an empty array generates nothing.

Each kind of element is handled differently:

| Element                                          | Placeholder                                                                     |
| ------------------------------------------------ | ------------------------------------------------------------------------------- |
| Text, such as `p`, `h3` and `span`               | One bar, with a width estimated from the text; full width when there is no text |
| Native media, such as `img` and `svg`            | A block that keeps `className` and the size                                     |
| Native controls, such as `button` and `input`    | A block that keeps `className`, at least 80px wide                              |
| Containers with children, such as `div` and `ul` | Kept as they are, and their children are processed                              |
| Containers without children                      | A block that keeps `className`                                                  |
| React components, such as `Button` and your own  | A single block that keeps `className`, at least 80px wide                       |

### Keep elements visible

Give an element a `key` and list it in `excludeKeys` to keep it as it is. It stays visible, but cannot be clicked while loading.

```tsx
<SkeletonContainer
  excludeKeys={['action']}
  loading={isLoading}
>
  <div className="flex items-center justify-between">
    <p>{task?.title}</p>
    <Button key="action">Take action</Button>
  </div>
</SkeletonContainer>
```

### Animation

`animation` can be `pulse`, `wave` or `none`. `Skeleton` always uses `pulse`; pass `className="animate-none"` to turn it off.

`wave` is a highlight that sweeps across the placeholders. It is provided by `@skyroc/tailwind-plugin`.

```tsx
<SkeletonContainer
  animation="wave"
  loading={isLoading}
>
  <h3>{article?.title}</h3>
  <p>{article?.summary}</p>
</SkeletonContainer>
```

### Color and radius

`skeletonColor` and `skeletonRadius` accept CSS values. They apply to every generated placeholder.

```tsx
<SkeletonContainer
  loading={isLoading}
  skeletonColor="hsl(var(--primary) / 0.18)"
  skeletonRadius="999px"
>
  <p>{summary}</p>
</SkeletonContainer>
```

For a single `Skeleton`, use `className`, such as `bg-primary/20 rounded-full`.

## API

### Skeleton

Also accepts native `div` attributes. They are passed to the block, which only exists while loading.

| Prop        | Type         | Default | Description                                |
| ----------- | ------------ | ------- | ------------------------------------------ |
| `className` | `ClassValue` | -       | Size, shape and color of the block         |
| `loading`   | `boolean`    | `true`  | Show the placeholder instead of `children` |
| `children`  | `ReactNode`  | -       | Content rendered when `loading` is `false` |

### SkeletonContainer

Also accepts native `div` attributes. They are passed to the wrapper, which only exists while loading.

| Prop             | Type                          | Default    | Description                                                                               |
| ---------------- | ----------------------------- | ---------- | ----------------------------------------------------------------------------------------- |
| `children`       | `ReactNode`                   | -          | Content to display, also used to generate the placeholders                                |
| `loading`        | `boolean`                     | `false`    | Show the placeholders instead of the content                                              |
| `animation`      | `'pulse' \| 'wave' \| 'none'` | `'pulse'`  | Placeholder animation                                                                     |
| `excludeKeys`    | `string[]`                    | `[]`       | Keys of the elements to leave as they are                                                 |
| `depth`          | `number`                      | `Infinity` | How many levels of nesting to process; the top level is `0`. Deeper content stays visible |
| `skeletonColor`  | `string`                      | -          | Background color of the placeholders                                                      |
| `skeletonRadius` | `string`                      | -          | Border radius of the placeholders                                                         |
| `className`      | `ClassValue`                  | -          | Class of the wrapper                                                                      |

## Accessibility

- While loading, the wrapper of `SkeletonContainer` has `aria-busy="true"` and `aria-live="polite"`.
- `Skeleton` adds no ARIA attributes. Set `aria-busy` on the region that is loading.
- The animations do not respond to the reduced motion setting. For `Skeleton`, add `motion-reduce:animate-none`.

## Notes

- `SkeletonContainer` does not look inside React components. Wrapping a whole `Card` or `<UserCard />` gives a single block, so put the container inside the component instead.
- Components with a small size, such as icons, are still at least 80px wide. Add `min-w-0` to their `className` to keep their own width.
- Since the wrapper is removed after loading, put layout classes on an element outside `SkeletonContainer`, or the layout will shift.
- An excluded component must pass unknown props to its DOM element, because it is marked with `data-skeleton-exclude`. Otherwise its background and border are hidden. The same applies to components deeper than `depth`.
