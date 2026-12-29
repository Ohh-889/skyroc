# ScrollArea 滚动区域

[English](./README.md) | 简体中文

带自定义滚动条的滚动区域，滚动条在各浏览器中外观一致，滚动本身仍是浏览器原生行为。基于 [Radix UI Scroll Area](https://www.radix-ui.com/primitives/docs/components/scroll-area) 封装，使用 `tailwind-variants` 管理样式。

有两种用法：

- **`ScrollArea`**：包裹内容即可渲染完整结构，带一个滚动条，适合大多数场景。
- **`ScrollAreaRoot` / `ScrollAreaViewport` / `ScrollAreaScrollbar` / `ScrollAreaThumb` / `ScrollAreaCorner`**：自行组合各部分，例如需要双向滚动时。

需要虚拟滚动的长列表，请使用 [`Virtualizer`](../virtualizer)；聊天消息请使用 [`MessageScroller`](../message-scroller/README_zh.md)。

## 使用

给滚动区域设置高度，内容放不下时即可滚动。

```tsx
import { ScrollArea } from '@skyroc/web-ui';

const Demo = () => (
  <ScrollArea className="h-72 w-48 rounded-md border">
    <div className="p-4">
      {Array.from({ length: 50 }, (_, index) => (
        <div key={index}>第 {index + 1} 项</div>
      ))}
    </div>
  </ScrollArea>
);
```

### 最大高度

需要高度随内容增长、到上限后再滚动时，请把 `max-h-*` 设置在 viewport 上。写在 `className` 上只会截断内容，无法滚动。

```tsx
<ScrollArea classNames={{ viewport: 'max-h-72' }}>{items}</ScrollArea>
```

### 横向滚动

内容需要比滚动区域更宽，例如使用 `w-max`。

```tsx
<ScrollArea
  className="w-96"
  orientation="horizontal"
>
  <div className="flex w-max gap-4 p-4">{images}</div>
</ScrollArea>
```

### 滚动条显示时机

`type` 设置滚动条何时显示。

| 类型     | 显示时机                       |
| -------- | ------------------------------ |
| `hover`  | 指针位于区域内，且内容溢出时   |
| `scroll` | 滚动时                         |
| `auto`   | 内容溢出时                     |
| `always` | 始终显示，内容没有溢出时也显示 |

使用 `hover` 和 `scroll` 时，可以用 `scrollHideDelay` 设置滚动条延迟多久隐藏。

```tsx
<ScrollArea
  className="h-72"
  type="auto"
>
  {items}
</ScrollArea>
```

### 尺寸

`size` 调整滚动条的粗细。

| 尺寸  | 粗细 |
| ----- | ---- |
| `xs`  | 6px  |
| `sm`  | 8px  |
| `md`  | 10px |
| `lg`  | 12px |
| `xl`  | 14px |
| `2xl` | 16px |

### 监听滚动

实际滚动的元素是 viewport，因此 `onScroll` 要通过 `viewportProps` 传入。直接写在 `ScrollArea` 上不会触发。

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

### 自定义样式

`className` 作用于根元素，其他部分请使用 `classNames`。

```tsx
<ScrollArea
  className="h-72 rounded-md border"
  classNames={{ scrollbar: 'bg-muted/60', thumb: 'bg-primary' }}
>
  {items}
</ScrollArea>
```

### 双向滚动

`ScrollArea` 只渲染一个滚动条，也只能沿该方向滚动。需要双向滚动时，请自行组合各部分。`ScrollAreaCorner` 可避免两个滚动条在交汇处重叠，`type="scroll"` 时不生效。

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

原生 `div` 的属性和 `ref` 会传给根元素。需要控制滚动位置时，请用 `viewportProps={{ ref }}` 获取 viewport。

| 属性              | 类型                                            | 默认值       | 说明                                                    |
| ----------------- | ----------------------------------------------- | ------------ | ------------------------------------------------------- |
| `children`        | `ReactNode`                                     | -            | 可滚动的内容                                            |
| `orientation`     | `'vertical' \| 'horizontal'`                    | `'vertical'` | 滚动方向                                                |
| `type`            | `'hover' \| 'scroll' \| 'auto' \| 'always'`     | `'hover'`    | 滚动条显示时机                                          |
| `scrollHideDelay` | `number`                                        | `600`        | 滚动条隐藏前的延迟，单位毫秒                            |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`       | 滚动条粗细                                              |
| `dir`             | `'ltr' \| 'rtl'`                                | `'ltr'`      | 阅读方向，有 Radix `DirectionProvider` 时默认继承它的值 |
| `nonce`           | `string`                                        | -            | CSP nonce，用于隐藏原生滚动条的内联样式                 |
| `className`       | `ClassValue`                                    | -            | 根元素 class，与 `classNames.root` 同时设置时取代后者   |
| `classNames`      | `ScrollAreaUi`                                  | -            | 各 slot 的 class                                        |
| `viewportProps`   | `ScrollAreaViewportProps`                       | -            | 传给 viewport 的属性                                    |
| `scrollbarProps`  | `ScrollAreaScrollbarProps`                      | -            | 传给滚动条的属性，会覆盖 `orientation` 和 `size`        |
| `thumbProps`      | `ScrollAreaThumbProps`                          | -            | 传给滑块的属性                                          |

### 子组件

所有子组件都支持 `className`、`ref` 和对应 Radix 组件的属性。

| 子组件                | 说明                                                 |
| --------------------- | ---------------------------------------------------- |
| `ScrollAreaRoot`      | 容器，支持 `type`、`scrollHideDelay` 和 `dir`        |
| `ScrollAreaViewport`  | 实际滚动的元素                                       |
| `ScrollAreaScrollbar` | 滚动条轨道，支持 `orientation`、`size`、`forceMount` |
| `ScrollAreaThumb`     | 可拖动的滑块，放在 `ScrollAreaScrollbar` 内          |
| `ScrollAreaCorner`    | 两个滚动条的交汇处，仅在两者同时显示时渲染           |

### classNames 插槽

| Slot        | 对应元素                                                    |
| ----------- | ----------------------------------------------------------- |
| `root`      | 容器                                                        |
| `viewport`  | 实际滚动的元素                                              |
| `scrollbar` | 滚动条轨道                                                  |
| `thumb`     | 可拖动的滑块                                                |
| `corner`    | 两个滚动条的交汇处；`ScrollArea` 只有一个滚动条，不会渲染它 |

## 无障碍

内容中没有可聚焦的元素时，部分浏览器无法用键盘滚动。请让 viewport 可聚焦，并设置名称：

```tsx
<ScrollArea
  className="h-72"
  viewportProps={{ 'aria-label': '更新日志', role: 'region', tabIndex: 0 }}
>
  {content}
</ScrollArea>
```

## 注意事项

- 滚动条浮在内容上方，遮挡内容时请给内容加内边距。
- 内容外层有一个 `display: table` 的容器，会被内容撑宽，因此纵向滚动时 `truncate` 不生效。可在 `classNames.viewport` 中加上 `[&>div]:block!` 来固定宽度。
- `viewportProps`、`scrollbarProps` 和 `thumbProps` 中的 `className` 会取代对应的 `classNames`，而不是合并。
- 需要滚动条隐藏时仍保留在 DOM 中，请通过 `scrollbarProps` 传入 `forceMount`，不要写在 `ScrollArea` 上。
- 可通过 `ConfigProvider` 的 `scrollArea` 统一设置所有滚动区域的 `className` 和 `classNames`。
