# Virtualizer

English | [简体中文](./README_zh.md)

Renders long lists and large grids quickly by only mounting the items in view. Built on [TanStack Virtual](https://tanstack.com/virtual/latest), and styled with `tailwind-variants`.

There are three ways to use it:

- **`VirtualList`**: a vertical or horizontal list. Use this in most cases.
- **`VirtualGrid`**: a grid that virtualizes both rows and columns.
- **`useVirtualizer` / `useWindowVirtualizer`**: the TanStack Virtual hooks, re-exported for building your own structure, for example a list that scrolls with the page.

For short content that only needs a styled scrollbar, use [`ScrollArea`](../scroll-area).

## Usage

Set `height` for the visible area and `itemSize` for the height of each item.

```tsx
import { VirtualList } from '@skyroc/web-ui';

const items = Array.from({ length: 10000 }, (_, index) => ({
  id: index,
  name: `Item ${index + 1}`
}));

const Demo = () => (
  <VirtualList
    className="rounded-lg border"
    data={items}
    height={300}
    itemSize={40}
    keyExtractor="id"
    renderItem={({ item }) => <div className="flex items-center border-b px-4">{item.name}</div>}
  />
);
```

`renderItem` must return a single element that accepts `style`, because the position and size are passed to it. Do not return a fragment or text, and do not set `position`, `transform`, `width` or `height` in the `style` of that element.

### Horizontal

`itemSize` is the width of each item. `height` is required here too, otherwise the list has no height.

```tsx
<VirtualList
  horizontal
  data={items}
  height={60}
  itemSize={120}
  width={400}
  renderItem={({ item }) => <div className="border-r px-2">{item.name}</div>}
/>
```

### Different sizes

If the size of each item is known, pass a function to `itemSize`.

```tsx
<VirtualList
  data={items}
  height={300}
  itemSize={index => (index % 2 ? 60 : 40)}
  renderItem={({ item }) => <div>{item.name}</div>}
/>
```

### Measured sizes

If the size depends on the content, set `dynamic`. Items are measured after they render, and `itemSize` is only the estimate used before that. Each item gets a wrapper, so `renderItem` can return any content.

```tsx
<VirtualList
  dynamic
  data={messages}
  height={300}
  itemSize={60}
  renderItem={({ item }) => <p className="px-4 py-2">{item.text}</p>}
/>
```

Use `gap` for the space between items.

### Scroll to an item

`ref` gives access to the virtualizer. `align` can be `start`, `center`, `end` or `auto`.

```tsx
import type { VirtualizerList } from '@skyroc/web-ui';
import { Button, VirtualList } from '@skyroc/web-ui';
import { useRef } from 'react';

const Demo = () => {
  const listRef = useRef<VirtualizerList>(null);

  return (
    <>
      <Button onClick={() => listRef.current?.scrollToIndex(4999, { align: 'center' })}>Go to 5000</Button>
      <VirtualList
        data={items}
        height={300}
        itemSize={40}
        ref={listRef}
        renderItem={({ item }) => <div>{item.name}</div>}
      />
    </>
  );
};
```

### Grid

`data` is a flat array that fills the grid row by row, with `columns` items in each row. Like `renderItem`, `renderCell` must return a single element that accepts `style`.

```tsx
<VirtualGrid
  columns={10}
  columnWidth={120}
  data={items}
  height={300}
  rowHeight={60}
  renderCell={(item, rowIndex, colIndex) => (
    <div className="flex items-center justify-center border">
      {item.name} [{rowIndex}, {colIndex}]
    </div>
  )}
/>
```

`rowHeight` and `columnWidth` also accept a function that receives the index. Cells are not measured, so there is no `dynamic` mode.

`gap` sets the space between rows. For the space between columns, use `columnProps`.

```tsx
<VirtualGrid
  columnProps={{ gap: 8 }}
  columns={10}
  columnWidth={120}
  data={items}
  gap={8}
  height={300}
  rowHeight={60}
  renderCell={item => <div>{item.name}</div>}
/>
```

### Scroll events

`onScroll` is called with the scroll offset when the visible range changes and when scrolling starts or stops, not on every scroll event. To follow every event, use `containerProps`.

```tsx
<VirtualList
  containerProps={{ onScroll: event => setOffset(event.currentTarget.scrollTop) }}
  data={items}
  height={300}
  itemSize={40}
  renderItem={({ item }) => <div>{item.name}</div>}
/>
```

## API

### Common props

Supported by both `VirtualList` and `VirtualGrid`. Other [TanStack Virtual options](https://tanstack.com/virtual/latest/docs/api/virtualizer) are also accepted; on `VirtualGrid` they apply to the rows.

| Prop             | Type                                              | Default | Description                                                               |
| ---------------- | ------------------------------------------------- | ------- | ------------------------------------------------------------------------- |
| `data`           | `T[]`                                             | -       | Items, required                                                           |
| `height`         | `number \| string`                                | -       | Height of the visible area; a vertical `VirtualList` uses `'100%'`        |
| `width`          | `number \| string`                                | -       | Width of the visible area; a horizontal `VirtualList` uses `'100%'`       |
| `keyExtractor`   | `keyof T \| ((item: T, index: number) => string)` | -       | React key of each item: a field name or a function; defaults to the index |
| `overscan`       | `number`                                          | `1`     | Extra items rendered on each side of the visible area                     |
| `gap`            | `number`                                          | `0`     | Space between items, in pixels; between rows on `VirtualGrid`             |
| `paddingStart`   | `number`                                          | `0`     | Space before the first item, in pixels                                    |
| `paddingEnd`     | `number`                                          | `0`     | Space after the last item, in pixels                                      |
| `onScroll`       | `(offset: number) => void`                        | -       | Called when the visible range or the scrolling state changes              |
| `onChange`       | `(instance: Virtualizer, sync: boolean) => void`  | -       | Called at the same time as `onScroll`, with the virtualizer               |
| `className`      | `ClassValue`                                      | -       | Root class; replaces `classNames.root` when both are set                  |
| `classNames`     | `VirtualizerClassNames`                           | -       | Class for each slot                                                       |
| `style`          | `CSSProperties`                                   | -       | Root style; overrides `height` and `width`                                |
| `containerProps` | `ComponentPropsWithoutRef<'div'>`                 | -       | Attributes passed to the root, except `className` and `style`             |

### VirtualList

| Prop         | Type                                       | Default | Description                                                   |
| ------------ | ------------------------------------------ | ------- | ------------------------------------------------------------- |
| `itemSize`   | `number \| ((index: number) => number)`    | -       | Item size in pixels, or the estimate with `dynamic`; required |
| `renderItem` | `(props: VirtualListItem<T>) => ReactNode` | -       | Renders an item, required                                     |
| `horizontal` | `boolean`                                  | `false` | Scrolls horizontally                                          |
| `dynamic`    | `boolean`                                  | `false` | Measures items after they render                              |
| `ref`        | `Ref<VirtualizerList>`                     | -       | The virtualizer, see [ref](#ref)                              |

`renderItem` receives:

| Field         | Type          | Description                                     |
| ------------- | ------------- | ----------------------------------------------- |
| `item`        | `T`           | Item from `data`                                |
| `index`       | `number`      | Index in `data`                                 |
| `virtualItem` | `VirtualItem` | Position and size: `start`, `end`, `size`, etc. |
| `virtualizer` | `Virtualizer` | The virtualizer                                 |

### VirtualGrid

| Prop          | Type                                                         | Default | Description                              |
| ------------- | ------------------------------------------------------------ | ------- | ---------------------------------------- |
| `columns`     | `number`                                                     | -       | Number of columns, required              |
| `columnWidth` | `number \| ((colIndex: number) => number)`                   | -       | Column width in pixels, required         |
| `rowHeight`   | `number \| ((rowIndex: number) => number)`                   | -       | Row height in pixels, required           |
| `renderCell`  | `(item: T, rowIndex: number, colIndex: number) => ReactNode` | -       | Renders a cell, required                 |
| `columnProps` | `Omit<VirtualizerOptions, ...>`                              | -       | TanStack Virtual options for the columns |
| `ref`         | `Ref<VirtualizerGrid>`                                       | -       | The virtualizers, see [ref](#ref)        |

### ref

| Member                                 | Description                                            |
| -------------------------------------- | ------------------------------------------------------ |
| `scrollToIndex(index, options?)`       | Scrolls to an item; to a row on `VirtualGrid`          |
| `scrollToOffset(offset, options?)`     | Scrolls to a position in pixels                        |
| `scrollBy(delta, options?)`            | Scrolls by a distance in pixels                        |
| `measure()`                            | Clears the cached sizes and calculates them again      |
| `containerRef`                         | The root element itself, not a ref object              |
| `rowVirtualizer` / `columnVirtualizer` | `VirtualGrid` only; the virtualizer for each direction |

### classNames slots

| Slot    | Element                                             |
| ------- | --------------------------------------------------- |
| `root`  | The element that scrolls                            |
| `inner` | Container inside it, as large as all items together |

## Accessibility

- No roles are added. For a list, set `role="list"` on the root and `role="listitem"` on each item. Only some items are in the DOM, so also set `aria-setsize` and `aria-posinset`.
- If the items have nothing focusable, some browsers cannot scroll the list with the keyboard. Make the root focusable and give it a name.
- The browser's find in page only finds items that are currently rendered.

```tsx
<VirtualList
  containerProps={{ 'aria-label': 'Users', role: 'list', tabIndex: 0 }}
  data={items}
  height={300}
  itemSize={40}
  renderItem={({ index, item }) => (
    <div
      aria-posinset={index + 1}
      aria-setsize={items.length}
      role="listitem"
    >
      {item.name}
    </div>
  )}
/>
```

## Notes

- The visible area needs a limited height. A vertical `VirtualList` without `height` fills its parent, so the parent must have a height. `VirtualGrid` without `height` grows with its content and renders every row.
- Items are unmounted when they leave the visible area and lose their state. Keep state that must survive outside the item.
- Sizes are cached. After `itemSize`, `rowHeight`, `columnWidth` or `gap` changes, call `measure()`; on `VirtualGrid`, call it on `rowVirtualizer` or `columnVirtualizer`.
- `keyExtractor` only sets the React key. When a `dynamic` list is reordered or items are added at the start, also pass `getItemKey` so that measured sizes follow their items. Keep the function stable between renders.
- Do not set `lanes`: items always take the full width, so they would overlap. Use `VirtualGrid` for multiple columns.
