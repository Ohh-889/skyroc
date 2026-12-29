# ScrollArea

English | [简体中文](./README_zh.md)

A scrollable area with a styled scrollbar that looks the same in every browser. Scrolling itself stays native. Built on [Radix UI Scroll Area](https://www.radix-ui.com/primitives/docs/components/scroll-area), and styled with `tailwind-variants`.

There are two ways to use it:

- **`ScrollArea`**: wrap the content and it renders the whole structure, with one scrollbar. Use this in most cases.
- **`ScrollAreaRoot` / `ScrollAreaViewport` / `ScrollAreaScrollbar` / `ScrollAreaThumb` / `ScrollAreaCorner`**: compose them yourself, for example to scroll in both directions.

For long lists that need virtualization, use [`Virtualizer`](../virtualizer). For chat messages, use [`MessageScroller`](../message-scroller).

## Usage

Give the area a height. The content scrolls when it does not fit.

```tsx
import { ScrollArea } from '@skyroc/web-ui';

const Demo = () => (
  <ScrollArea className="h-72 w-48 rounded-md border">
    <div className="p-4">
      {Array.from({ length: 50 }, (_, index) => (
        <div key={index}>Item {index + 1}</div>
      ))}
    </div>
  </ScrollArea>
);
```

### Maximum height

To let the area grow with its content up to a limit, set `max-h-*` on the viewport. On `className` it cuts the content off without making it scrollable.

```tsx
<ScrollArea classNames={{ viewport: 'max-h-72' }}>{items}</ScrollArea>
```

### Horizontal

The content must be wider than the area, for example with `w-max`.

```tsx
<ScrollArea
  className="w-96"
  orientation="horizontal"
>
  <div className="flex w-max gap-4 p-4">{images}</div>
</ScrollArea>
```

### Scrollbar visibility

`type` sets when the scrollbar is shown.

| Type     | Shown                                                    |
| -------- | -------------------------------------------------------- |
| `hover`  | While the pointer is over the area and content overflows |
| `scroll` | While scrolling                                          |
| `auto`   | Whenever content overflows                               |
| `always` | Always, even when nothing overflows                      |

With `hover` and `scroll`, `scrollHideDelay` sets how long the scrollbar stays before it hides.

```tsx
<ScrollArea
  className="h-72"
  type="auto"
>
  {items}
</ScrollArea>
```

### Sizes

`size` changes the thickness of the scrollbar.

| Size  | Thickness |
| ----- | --------- |
| `xs`  | 6px       |
| `sm`  | 8px       |
| `md`  | 10px      |
| `lg`  | 12px      |
| `xl`  | 14px      |
| `2xl` | 16px      |

### Scroll events

The viewport is the element that scrolls, so pass `onScroll` through `viewportProps`. On `ScrollArea` itself it is never called.

```tsx
<ScrollArea
  className="h-72"
  viewportProps={{
    onScroll: event => setScrolled(event.currentTarget.scrollTop > 0)
  }}
>
  {items}
</ScrollArea>
```

### Styling

`className` applies to the root. Use `classNames` for the other parts.

```tsx
<ScrollArea
  className="h-72 rounded-md border"
  classNames={{ scrollbar: 'bg-muted/60', thumb: 'bg-primary' }}
>
  {items}
</ScrollArea>
```

### Both directions

`ScrollArea` renders one scrollbar and only scrolls in that direction. Compose the parts to scroll in both. `ScrollAreaCorner` keeps the two scrollbars from overlapping where they meet; it has no effect with `type="scroll"`.

```tsx
<ScrollAreaRoot className="h-72 w-96">
  <ScrollAreaViewport>
    <div className="w-max p-4">{table}</div>
  </ScrollAreaViewport>
  <ScrollAreaScrollbar orientation="vertical">
    <ScrollAreaThumb />
  </ScrollAreaScrollbar>
  <ScrollAreaScrollbar orientation="horizontal">
    <ScrollAreaThumb />
  </ScrollAreaScrollbar>
  <ScrollAreaCorner />
</ScrollAreaRoot>
```

## API

### ScrollArea

Native `div` attributes and `ref` are passed to the root. To control the scroll position, get the viewport with `viewportProps={{ ref }}`.

| Prop              | Type                                            | Default      | Description                                                            |
| ----------------- | ----------------------------------------------- | ------------ | ---------------------------------------------------------------------- |
| `children`        | `ReactNode`                                     | -            | Scrollable content                                                     |
| `orientation`     | `'vertical' \| 'horizontal'`                    | `'vertical'` | Scroll direction                                                       |
| `type`            | `'hover' \| 'scroll' \| 'auto' \| 'always'`     | `'hover'`    | When the scrollbar is shown                                            |
| `scrollHideDelay` | `number`                                        | `600`        | Delay before the scrollbar hides, in milliseconds                      |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`       | Scrollbar thickness                                                    |
| `dir`             | `'ltr' \| 'rtl'`                                | `'ltr'`      | Reading direction; inherited from the Radix `DirectionProvider` if any |
| `nonce`           | `string`                                        | -            | CSP nonce for the inline style that hides the native scrollbar         |
| `className`       | `ClassValue`                                    | -            | Root class; replaces `classNames.root` when both are set               |
| `classNames`      | `ScrollAreaUi`                                  | -            | Class for each slot                                                    |
| `viewportProps`   | `ScrollAreaViewportProps`                       | -            | Props passed to the viewport                                           |
| `scrollbarProps`  | `ScrollAreaScrollbarProps`                      | -            | Props passed to the scrollbar; override `orientation` and `size`       |
| `thumbProps`      | `ScrollAreaThumbProps`                          | -            | Props passed to the thumb                                              |

### Parts

All parts accept `className`, `ref` and the props of the matching Radix part.

| Part                  | Description                                                       |
| --------------------- | ----------------------------------------------------------------- |
| `ScrollAreaRoot`      | Container; accepts `type`, `scrollHideDelay` and `dir`            |
| `ScrollAreaViewport`  | The element that scrolls                                          |
| `ScrollAreaScrollbar` | Scrollbar track; accepts `orientation`, `size` and `forceMount`   |
| `ScrollAreaThumb`     | Draggable handle; place it inside `ScrollAreaScrollbar`           |
| `ScrollAreaCorner`    | Where the two scrollbars meet; only rendered while both are shown |

### classNames slots

| Slot        | Element                                                                                 |
| ----------- | --------------------------------------------------------------------------------------- |
| `root`      | Container                                                                               |
| `viewport`  | The element that scrolls                                                                |
| `scrollbar` | Scrollbar track                                                                         |
| `thumb`     | Draggable handle                                                                        |
| `corner`    | Where two scrollbars meet; never rendered by `ScrollArea`, which has only one scrollbar |

## Accessibility

If the content has nothing focusable, some browsers cannot scroll it with the keyboard. Make the viewport focusable and give it a name:

```tsx
<ScrollArea
  className="h-72"
  viewportProps={{ 'aria-label': 'Release notes', role: 'region', tabIndex: 0 }}
>
  {content}
</ScrollArea>
```

## Notes

- The scrollbar is drawn over the content. Add padding to the content if it covers something.
- The content sits in a wrapper with `display: table`, which grows with its content, so `truncate` has no effect in a vertical area. Add `[&>div]:block!` to `classNames.viewport` to fix the width.
- A `className` in `viewportProps`, `scrollbarProps` or `thumbProps` replaces the matching `classNames` entry instead of merging with it.
- To keep the scrollbar mounted while it is hidden, pass `forceMount` through `scrollbarProps`, not to `ScrollArea`.
- `ConfigProvider` can set `className` and `classNames` for all scroll areas through `scrollArea`.
