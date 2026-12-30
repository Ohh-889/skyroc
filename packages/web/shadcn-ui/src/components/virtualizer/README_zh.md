# Virtualizer 虚拟列表

[English](./README.md) | 简体中文

只渲染可见区域内的内容，用于流畅展示长列表和大型网格。基于 [TanStack Virtual](https://tanstack.com/virtual/latest) 构建，使用 `tailwind-variants` 管理样式。

有三种使用方式：

- **`VirtualList`**：纵向或横向列表，适合大多数场景。
- **`VirtualGrid`**：行和列都虚拟化的网格。
- **`useVirtualizer` / `useWindowVirtualizer`**：从 TanStack Virtual 重新导出的 hook，适合自行搭建结构的场景，例如跟随页面滚动的列表。

内容不多、只需要统一滚动条样式时，请使用 [`ScrollArea`](../scroll-area)。

## 使用

通过 `height` 设置可见区域的高度，通过 `itemSize` 设置每项的高度。

```tsx
import { VirtualList } from '@skyroc/web-ui';

const items = Array.from({ length: 10000 }, (_, index) => ({
  id: index,
  name: `第 ${index + 1} 项`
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

`renderItem` 必须返回单个支持 `style` 的元素，因为位置和尺寸会通过 `style` 传给它。请勿返回 Fragment 或文本，也不要在该元素的 `style` 中设置 `position`、`transform`、`width` 或 `height`。

### 横向

此时 `itemSize` 表示每项的宽度。`height` 同样需要设置，否则列表没有高度。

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

### 不同尺寸

每项的尺寸已知时，向 `itemSize` 传入函数。

```tsx
<VirtualList
  data={items}
  height={300}
  itemSize={index => (index % 2 ? 60 : 40)}
  renderItem={({ item }) => <div>{item.name}</div>}
/>
```

### 自动测量

尺寸由内容决定时，设置 `dynamic`。列表项会在渲染后测量，`itemSize` 仅作为测量前的预估值。每项外层会包一个容器，因此 `renderItem` 可以返回任意内容。

```tsx
<VirtualList
  dynamic
  data={messages}
  height={300}
  itemSize={60}
  renderItem={({ item }) => <p className="px-4 py-2">{item.text}</p>}
/>
```

列表项之间的间距请使用 `gap` 设置。

### 滚动到指定项

通过 `ref` 获取 virtualizer。`align` 可选 `start`、`center`、`end` 和 `auto`。

```tsx
import type { VirtualizerList } from '@skyroc/web-ui';
import { Button, VirtualList } from '@skyroc/web-ui';
import { useRef } from 'react';

const Demo = () => {
  const listRef = useRef<VirtualizerList>(null);

  return (
    <>
      <Button onClick={() => listRef.current?.scrollToIndex(4999, { align: 'center' })}>跳转到第 5000 项</Button>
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

### 网格

`data` 是一维数组，按行依次填充，每行 `columns` 项。与 `renderItem` 相同，`renderCell` 必须返回单个支持 `style` 的元素。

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

`rowHeight` 和 `columnWidth` 也可以传入函数，参数为对应的索引。单元格不会自动测量，因此没有 `dynamic` 模式。

`gap` 设置行间距，列间距通过 `columnProps` 设置。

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

### 滚动事件

`onScroll` 在可见范围变化以及滚动开始、停止时触发，参数为滚动偏移量，并非每次滚动事件都会触发。需要监听每次滚动时，请使用 `containerProps`。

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

### 通用属性

`VirtualList` 和 `VirtualGrid` 都支持。同时支持其他 [TanStack Virtual 选项](https://tanstack.com/virtual/latest/docs/api/virtualizer)，在 `VirtualGrid` 上这些选项作用于行。

| 属性             | 类型                                              | 默认值 | 说明                                                  |
| ---------------- | ------------------------------------------------- | ------ | ----------------------------------------------------- |
| `data`           | `T[]`                                             | -      | 数据，必填                                            |
| `height`         | `number \| string`                                | -      | 可见区域的高度，纵向 `VirtualList` 默认为 `'100%'`    |
| `width`          | `number \| string`                                | -      | 可见区域的宽度，横向 `VirtualList` 默认为 `'100%'`    |
| `keyExtractor`   | `keyof T \| ((item: T, index: number) => string)` | -      | 每项的 React key，可传字段名或函数，默认使用索引      |
| `overscan`       | `number`                                          | `1`    | 可见区域两侧额外渲染的数量                            |
| `gap`            | `number`                                          | `0`    | 列表项间距，单位像素；在 `VirtualGrid` 上为行间距     |
| `paddingStart`   | `number`                                          | `0`    | 第一项之前的留白，单位像素                            |
| `paddingEnd`     | `number`                                          | `0`    | 最后一项之后的留白，单位像素                          |
| `onScroll`       | `(offset: number) => void`                        | -      | 可见范围或滚动状态变化时触发                          |
| `onChange`       | `(instance: Virtualizer, sync: boolean) => void`  | -      | 与 `onScroll` 同时触发，参数为 virtualizer            |
| `className`      | `ClassValue`                                      | -      | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`     | `VirtualizerClassNames`                           | -      | 各 slot 的 class                                      |
| `style`          | `CSSProperties`                                   | -      | 根元素样式，会覆盖 `height` 和 `width`                |
| `containerProps` | `ComponentPropsWithoutRef<'div'>`                 | -      | 传给根元素的属性，`className` 和 `style` 除外         |

### VirtualList

| 属性         | 类型                                       | 默认值  | 说明                                                  |
| ------------ | ------------------------------------------ | ------- | ----------------------------------------------------- |
| `itemSize`   | `number \| ((index: number) => number)`    | -       | 每项的尺寸，单位像素；设置 `dynamic` 时为预估值，必填 |
| `renderItem` | `(props: VirtualListItem<T>) => ReactNode` | -       | 渲染列表项，必填                                      |
| `horizontal` | `boolean`                                  | `false` | 是否横向滚动                                          |
| `dynamic`    | `boolean`                                  | `false` | 是否在渲染后测量列表项                                |
| `ref`        | `Ref<VirtualizerList>`                     | -       | virtualizer，见 [ref](#ref)                           |

`renderItem` 的参数：

| 字段          | 类型          | 说明                                  |
| ------------- | ------------- | ------------------------------------- |
| `item`        | `T`           | `data` 中的数据                       |
| `index`       | `number`      | 在 `data` 中的索引                    |
| `virtualItem` | `VirtualItem` | 位置与尺寸，如 `start`、`end`、`size` |
| `virtualizer` | `Virtualizer` | virtualizer                           |

### VirtualGrid

| 属性          | 类型                                                         | 默认值 | 说明                             |
| ------------- | ------------------------------------------------------------ | ------ | -------------------------------- |
| `columns`     | `number`                                                     | -      | 列数，必填                       |
| `columnWidth` | `number \| ((colIndex: number) => number)`                   | -      | 列宽，单位像素，必填             |
| `rowHeight`   | `number \| ((rowIndex: number) => number)`                   | -      | 行高，单位像素，必填             |
| `renderCell`  | `(item: T, rowIndex: number, colIndex: number) => ReactNode` | -      | 渲染单元格，必填                 |
| `columnProps` | `Omit<VirtualizerOptions, ...>`                              | -      | 作用于列的 TanStack Virtual 选项 |
| `ref`         | `Ref<VirtualizerGrid>`                                       | -      | virtualizer，见 [ref](#ref)      |

### ref

| 成员                                   | 说明                                       |
| -------------------------------------- | ------------------------------------------ |
| `scrollToIndex(index, options?)`       | 滚动到指定项，在 `VirtualGrid` 上为指定行  |
| `scrollToOffset(offset, options?)`     | 滚动到指定位置，单位像素                   |
| `scrollBy(delta, options?)`            | 滚动指定距离，单位像素                     |
| `measure()`                            | 清除缓存的尺寸并重新计算                   |
| `containerRef`                         | 根元素本身，不是 ref 对象                  |
| `rowVirtualizer` / `columnVirtualizer` | 仅 `VirtualGrid`，行和列各自的 virtualizer |

### classNames 插槽

| Slot    | 对应元素                         |
| ------- | -------------------------------- |
| `root`  | 实际滚动的元素                   |
| `inner` | 内部容器，尺寸为所有内容的总尺寸 |

## 无障碍

- 组件不会添加 role。用作列表时，请在根元素上设置 `role="list"`，在每项上设置 `role="listitem"`。由于 DOM 中只有部分列表项，还应设置 `aria-setsize` 和 `aria-posinset`。
- 列表项中没有可聚焦元素时，部分浏览器无法用键盘滚动列表。请让根元素可聚焦，并为其设置名称。
- 浏览器的页内查找只能找到当前已渲染的内容。

```tsx
<VirtualList
  containerProps={{ 'aria-label': '用户', role: 'list', tabIndex: 0 }}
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

## 注意事项

- 可见区域的高度必须有限制。纵向 `VirtualList` 未设置 `height` 时会填满父元素，因此父元素需要有高度；`VirtualGrid` 未设置 `height` 时会随内容增高，并渲染所有行。
- 列表项离开可见区域后会被卸载，内部状态随之丢失。需要保留的状态请放在列表项之外。
- 尺寸会被缓存。`itemSize`、`rowHeight`、`columnWidth` 或 `gap` 变化后，请调用 `measure()`；在 `VirtualGrid` 上，请通过 `rowVirtualizer` 或 `columnVirtualizer` 调用。
- `keyExtractor` 只用于设置 React key。`dynamic` 列表会重新排序或在开头插入数据时，还需传入 `getItemKey`，使测量结果与列表项对应。该函数的引用应在多次渲染间保持不变。
- 请勿设置 `lanes`：列表项始终占满宽度，会互相重叠。需要多列时请使用 `VirtualGrid`。
