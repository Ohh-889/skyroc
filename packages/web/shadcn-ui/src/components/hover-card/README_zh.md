# HoverCard 悬停卡片

[English](./README.md) | 简体中文

指针停留在元素上时出现的卡片，适合预览用户资料、链接内容等补充信息。基于 [Radix UI Hover Card](https://www.radix-ui.com/primitives/docs/components/hover-card) 封装，使用 `tailwind-variants` 管理样式。

只需要一句简短说明时，请使用 [`Tooltip`](../tooltip)；内容需要支持触屏或供用户操作时，请使用点击打开的 [`Popover`](../popover)。

## 使用

```tsx
import { Button, HoverCard } from '@skyroc/web-ui';

const Demo = () => (
  <HoverCard trigger={<Button variant="link">@skyroc</Button>}>
    <h4 className="font-semibold">@skyroc</h4>
    <p>一支前端技术团队。</p>
  </HoverCard>
);
```

指针停留在触发元素或卡片上时，卡片保持打开。

### 位置

默认在触发元素下方居中显示，可通过 `side` 修改方向，通过 `contentProps` 的 `align` 修改对齐方式。空间不足时会移到相反的一侧。

```tsx
<HoverCard
  contentProps={{ align: 'start' }}
  side="right"
  trigger={<Button variant="link">@skyroc</Button>}
>
  资料详情
</HoverCard>
```

### 箭头

```tsx
<HoverCard
  showArrow
  trigger={<Button variant="link">@skyroc</Button>}
>
  资料详情
</HoverCard>
```

### 延迟

默认 700ms 后打开，300ms 后关闭。`closeDelay` 不宜过小，要给指针留出从触发元素移到卡片的时间。

```tsx
<HoverCard
  closeDelay={150}
  openDelay={200}
  trigger={<Button variant="link">@skyroc</Button>}
>
  资料详情
</HoverCard>
```

### 受控

```tsx
const [open, setOpen] = useState(false);

<HoverCard
  open={open}
  trigger={<Button variant="link">@skyroc</Button>}
  onOpenChange={setOpen}
>
  资料详情
</HoverCard>;
```

### 尺寸

`size` 影响宽度、内边距、字号和箭头。

| 尺寸  | 宽度  | 内边距 | 字号 |
| ----- | ----- | ------ | ---- |
| `xs`  | 192px | 12px   | 10px |
| `sm`  | 224px | 14px   | 12px |
| `md`  | 256px | 16px   | 14px |
| `lg`  | 288px | 18px   | 16px |
| `xl`  | 320px | 20px   | 18px |
| `2xl` | 384px | 22px   | 20px |

### 自定义样式

`className` 作用于卡片，可用来修改宽度，设为 `w-auto` 时宽度随内容变化。

```tsx
<HoverCard
  showArrow
  className="w-80"
  classNames={{ arrow: 'fill-primary' }}
  trigger={<Button variant="link">@skyroc</Button>}
>
  资料详情
</HoverCard>
```

### 组合使用

需要完全控制结构时，可自行组合各部分。`size` 不通过 context 共享，需要分别传给各部分。`HoverCardContent` 已经渲染在 Portal 中。

```tsx
<HoverCardRoot>
  <HoverCardTrigger asChild>
    <Button variant="link">@skyroc</Button>
  </HoverCardTrigger>
  <HoverCardContent size="lg">
    资料详情
    <HoverCardArrow size="lg" />
  </HoverCardContent>
</HoverCardRoot>
```

## API

### HoverCard

| 属性           | 类型                                            | 默认值     | 说明                                                       |
| -------------- | ----------------------------------------------- | ---------- | ---------------------------------------------------------- |
| `trigger`      | `ReactNode`                                     | -          | 打开卡片的元素，须为单个 React 元素                        |
| `children`     | `ReactNode`                                     | -          | 卡片内容                                                   |
| `side`         | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'bottom'` | 卡片出现在触发元素的哪一侧，`contentProps.side` 优先级更高 |
| `showArrow`    | `boolean`                                       | `false`    | 是否显示指向触发元素的箭头                                 |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | 宽度、内边距、字号和箭头大小                               |
| `openDelay`    | `number`                                        | `700`      | 打开前的延迟，单位毫秒                                     |
| `closeDelay`   | `number`                                        | `300`      | 关闭前的延迟，单位毫秒                                     |
| `open`         | `boolean`                                       | -          | 打开状态（受控）                                           |
| `defaultOpen`  | `boolean`                                       | `false`    | 初始打开状态（非受控）                                     |
| `onOpenChange` | `(open: boolean) => void`                       | -          | 打开状态变化时触发                                         |
| `className`    | `ClassValue`                                    | -          | 卡片 class，与 `classNames.content` 同时设置时取代后者     |
| `classNames`   | `HoverCardClassNames`                           | -          | 各插槽的 class                                             |
| `contentProps` | `HoverCardContentProps`                         | -          | 传给 `HoverCardContent` 的属性，如 `align`、`sideOffset`   |
| `arrowProps`   | `HoverCardArrowProps`                           | -          | 传给箭头的属性，仅在 `showArrow` 为 `true` 时使用          |

`ref` 指向卡片元素。

### HoverCardContent

同时支持 Radix `HoverCard.Content` 的其他属性，如 `collisionPadding`、`onEscapeKeyDown`。

| 属性         | 类型                                            | 默认值     | 说明                       |
| ------------ | ----------------------------------------------- | ---------- | -------------------------- |
| `side`       | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'bottom'` | 卡片出现在触发元素的哪一侧 |
| `align`      | `'start' \| 'center' \| 'end'`                  | `'center'` | 与触发元素的对齐方式       |
| `sideOffset` | `number`                                        | `8`        | 与触发元素的距离，单位像素 |
| `size`       | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | 宽度、内边距和字号         |
| `className`  | `ClassValue`                                    | -          | 卡片 class                 |

### classNames 插槽

| Slot      | 对应元素 |
| --------- | -------- |
| `content` | 卡片     |
| `arrow`   | 箭头     |

## 无障碍

- 触屏上不会打开，屏幕阅读器也不会得知卡片的存在。只用它展示在别处也能获取的补充信息，例如触发链接指向的页面中已有的内容。
- 触发元素获得键盘焦点时也会打开，因此请使用链接、按钮等可聚焦的元素。按 `Esc` 可关闭。
- 卡片内的链接和按钮无法通过 `Tab` 聚焦。需要用户操作时，请使用 [`Popover`](../popover)。

## 注意事项

- 请在 `HoverCard` 上设置 `size`，不要写在 `contentProps` 里，否则箭头大小不会跟着变化。
- `arrowProps` 中的 `className` 会取代 `classNames.arrow`，而不是合并。
- 可通过 `ConfigProvider` 的 `hoverCard` 统一设置所有悬停卡片的 `className`、`classNames`、`showArrow` 和 `size`。
