# Tooltip 文字提示

[English](./README.md) | 简体中文

悬停或聚焦元素时出现的简短文字，用于说明元素的作用。基于 [Radix UI Tooltip](https://www.radix-ui.com/primitives/docs/components/tooltip) 封装，使用 `tailwind-variants` 管理样式。

需要预览较丰富的内容时，请使用 [`HoverCard`](../hover-card)；内容需要支持触屏或供用户操作时，请使用点击打开的 [`Popover`](../popover)。

## 使用

所有 `Tooltip` 都必须放在 `TooltipProvider` 内，否则会报错。通常在应用根部添加一个即可。

```tsx
import { TooltipProvider } from '@skyroc/web-ui';

const App = () => (
  <TooltipProvider>
    <Page />
  </TooltipProvider>
);
```

然后包裹触发元素，并传入 `content`。

```tsx
import { Button, Tooltip } from '@skyroc/web-ui';

const Demo = () => (
  <Tooltip content="保存更改">
    <Button>保存</Button>
  </Tooltip>
);
```

触发元素须为单个 React 元素，能够接收 `ref`，并将属性传给 DOM 元素。

### 位置

默认在触发元素上方居中显示，可通过 `side` 修改方向，通过 `contentProps` 的 `align` 修改对齐方式。空间不足时会移到相反的一侧。

```tsx
<Tooltip
  content="保存更改"
  contentProps={{ align: 'start' }}
  side="right"
>
  <Button>保存</Button>
</Tooltip>
```

### 箭头

```tsx
<Tooltip
  showArrow
  content="保存更改"
>
  <Button>保存</Button>
</Tooltip>
```

### 延迟

悬停 700ms 后打开，键盘聚焦时立即打开。一个提示关闭后的 300ms 内，同一个 `TooltipProvider` 下的其他提示会立即打开。

可在 `TooltipProvider` 上统一设置延迟，也可以用 `delayDuration` 单独设置。

```tsx
<TooltipProvider delayDuration={300}>
  <Tooltip content="300ms 后打开">
    <Button>保存</Button>
  </Tooltip>
  <Tooltip
    content="立即打开"
    delayDuration={0}
  >
    <Button>复制</Button>
  </Tooltip>
</TooltipProvider>
```

### 受控

```tsx
const [open, setOpen] = useState(false);

<Tooltip
  content="保存更改"
  open={open}
  onOpenChange={setOpen}
>
  <Button>保存</Button>
</Tooltip>;
```

### 禁用的按钮

禁用的按钮无法响应悬停和聚焦。请在外面包一层可聚焦的元素，作为触发元素。

```tsx
<Tooltip content="没有操作权限">
  <span
    className="inline-flex"
    tabIndex={0}
  >
    <Button disabled>删除</Button>
  </span>
</Tooltip>
```

### 尺寸

`size` 影响内边距、字号和箭头。

| 尺寸  | 水平内边距 | 垂直内边距 | 字号 |
| ----- | ---------- | ---------- | ---- |
| `xs`  | 8px        | 4px        | 10px |
| `sm`  | 10px       | 5px        | 12px |
| `md`  | 12px       | 6px        | 14px |
| `lg`  | 14px       | 7px        | 16px |
| `xl`  | 16px       | 8px        | 18px |
| `2xl` | 18px       | 10px       | 20px |

### 自定义样式

`className` 作用于提示框。提示框没有最大宽度，文字较长时请加上 `max-w-*`。修改背景色时，箭头的 `fill-*` 也需要一起修改。

```tsx
<Tooltip
  showArrow
  content="保存草稿，并通知所有关注此页面的人"
  classNames={{
    arrow: 'fill-primary',
    content: 'max-w-60 border-primary bg-primary text-primary-foreground'
  }}
>
  <Button>保存</Button>
</Tooltip>
```

### 组合使用

需要完全控制结构时，可自行组合各部分。`size` 不通过 context 共享，需要分别传给各部分。`TooltipContent` 已经渲染在 Portal 中。

```tsx
<TooltipRoot>
  <TooltipTrigger asChild>
    <Button>保存</Button>
  </TooltipTrigger>
  <TooltipContent size="lg">
    保存更改
    <TooltipArrow size="lg" />
  </TooltipContent>
</TooltipRoot>
```

## API

### Tooltip

| 属性                      | 类型                                            | 默认值  | 说明                                                                       |
| ------------------------- | ----------------------------------------------- | ------- | -------------------------------------------------------------------------- |
| `content`                 | `ReactNode`                                     | -       | 提示内容，必填                                                             |
| `children`                | `ReactNode`                                     | -       | 触发元素，须为单个 React 元素                                              |
| `side`                    | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'top'` | 提示框出现在触发元素的哪一侧，`contentProps.side` 优先级更高               |
| `showArrow`               | `boolean`                                       | `false` | 是否显示指向触发元素的箭头                                                 |
| `size`                    | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | 内边距、字号和箭头大小                                                     |
| `delayDuration`           | `number`                                        | -       | 悬停后打开的延迟，单位毫秒，不设置时跟随 `TooltipProvider`                 |
| `disableHoverableContent` | `boolean`                                       | -       | 指针离开触发元素时是否立即关闭，不设置时跟随 `TooltipProvider`             |
| `open`                    | `boolean`                                       | -       | 打开状态（受控）                                                           |
| `defaultOpen`             | `boolean`                                       | `false` | 初始打开状态（非受控）                                                     |
| `onOpenChange`            | `(open: boolean) => void`                       | -       | 打开状态变化时触发                                                         |
| `className`               | `ClassValue`                                    | -       | 提示框 class，与 `classNames.content` 同时设置时取代后者                   |
| `classNames`              | `TooltipClassNames`                             | -       | 各插槽的 class                                                             |
| `contentProps`            | `TooltipContentProps`                           | -       | 传给 `TooltipContent` 的属性，如 `align`、`sideOffset`，不支持 `className` |
| `arrowProps`              | `TooltipArrowProps`                             | -       | 传给箭头的属性，仅在 `showArrow` 为 `true` 时使用                          |

### TooltipProvider

| 属性                      | 类型      | 默认值  | 说明                                             |
| ------------------------- | --------- | ------- | ------------------------------------------------ |
| `delayDuration`           | `number`  | `700`   | 悬停后打开的延迟，单位毫秒                       |
| `skipDelayDuration`       | `number`  | `300`   | 关闭后多长时间内打开其他提示无需延迟，单位毫秒   |
| `disableHoverableContent` | `boolean` | `false` | 指针离开触发元素时是否立即关闭，即使正移向提示框 |

### TooltipContent

同时支持 Radix `Tooltip.Content` 的其他属性，如 `collisionPadding`、`onEscapeKeyDown`。`ref` 指向提示框元素。

| 属性              | 类型                                            | 默认值     | 说明                         |
| ----------------- | ----------------------------------------------- | ---------- | ---------------------------- |
| `side`            | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'top'`    | 提示框出现在触发元素的哪一侧 |
| `align`           | `'start' \| 'center' \| 'end'`                  | `'center'` | 与触发元素的对齐方式         |
| `sideOffset`      | `number`                                        | `8`        | 与触发元素的距离，单位像素   |
| `avoidCollisions` | `boolean`                                       | `true`     | 空间不足时是否自动调整位置   |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | 内边距和字号                 |
| `className`       | `ClassValue`                                    | -          | 提示框 class                 |

### classNames 插槽

| Slot      | 对应元素 |
| --------- | -------- |
| `content` | 提示框   |
| `arrow`   | 箭头     |

## 无障碍

- 触屏上不会打开，不要把完成操作所必需的信息放在提示中。
- 提示会作为触发元素的描述播报，而不是名称。只有图标的按钮仍需设置 `aria-label`。
- 请使用按钮、链接等可聚焦的触发元素，让键盘用户也能打开。按 `Esc` 可关闭。
- 不要在提示中放置链接或按钮，键盘无法聚焦到它们。需要时请使用 [`Popover`](../popover)。

## 注意事项

- 同一时间只会打开一个提示。点击触发元素，或滚动其所在的容器时，提示也会关闭。
- 请在 `Tooltip` 上设置 `size`，不要写在 `contentProps` 里，否则箭头大小不会跟着变化。
- `arrowProps` 中的 `className` 会取代 `classNames.arrow`，而不是合并。
- 可通过 `ConfigProvider` 的 `tooltip` 统一设置所有提示的 `className`、`classNames`、`showArrow` 和 `size`。它不能代替 `TooltipProvider`，后者仍然必需，延迟也在后者上设置。
