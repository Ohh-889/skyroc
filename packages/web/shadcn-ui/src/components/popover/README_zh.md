# Popover 气泡卡片

[English](./README.md) | 简体中文

点击元素后在其旁边打开的面板，适合放置简短表单、设置项等可操作的内容。基于 [Radix UI Popover](https://www.radix-ui.com/primitives/docs/components/popover) 封装，使用 `tailwind-variants` 管理样式。

有两种使用方式：

- **`Popover`**：传入 `trigger`、`title`、`description` 和 `children`，自动渲染完整结构，适合大多数场景。
- **`PopoverRoot` / `PopoverTrigger` / `PopoverContent`** 等子组件：需要完全控制结构时自行组合。

只需要一句简短说明时，请使用 [`Tooltip`](../tooltip)；悬停预览请使用 [`HoverCard`](../hover-card)；操作列表请使用 [`DropdownMenu`](../dropdown-menu)；需要用户集中处理的内容请使用 [`Dialog`](../dialog)。

## 使用

```tsx
import { Button, Input, Popover } from '@skyroc/web-ui';

const Demo = () => (
  <Popover
    className="w-72"
    description="设置图层的尺寸。"
    title="尺寸"
    trigger={<Button variant="plain">编辑尺寸</Button>}
  >
    <Input
      aria-label="宽度"
      defaultValue="100%"
    />
  </Popover>
);
```

面板宽度默认随内容变化，可通过 `className` 设置。点击外部、按 `Esc` 或再次点击触发元素时关闭。

### 位置

默认在触发元素下方居中显示，可通过 `side` 和 `align` 修改。空间不足时会移到相反的一侧。

```tsx
<Popover
  align="start"
  aria-label="设置"
  side="right"
  trigger={<Button>设置</Button>}
>
  设置
</Popover>
```

### 箭头

```tsx
<Popover
  showArrow
  aria-label="帮助"
  trigger={<Button>帮助</Button>}
>
  帮助内容
</Popover>
```

### 关闭按钮

`closeIcon` 是整个按钮，而不只是图标。它须为单个能接收 `onClick` 的 React 元素，位置需要自行设置。

```tsx
<Popover
  aria-label="详情"
  className="pr-12"
  closeIcon={
    <Button
      aria-label="关闭"
      className="absolute right-2 top-2"
      size="xs"
      variant="ghost"
    >
      <X />
    </Button>
  }
  trigger={<Button>详情</Button>}
>
  详情
</Popover>
```

### 受控

需要从内容中关闭面板时（例如保存之后），请控制 `open`。

```tsx
const [open, setOpen] = useState(false);

<Popover
  aria-label="筛选"
  open={open}
  trigger={<Button>筛选</Button>}
  onOpenChange={setOpen}
>
  <Button onClick={() => setOpen(false)}>应用</Button>
</Popover>;
```

### 模态

设置 `modal` 后，面板打开期间页面其他部分无法滚动和点击，键盘焦点也会留在面板内。

```tsx
<Popover
  modal
  aria-label="筛选"
  trigger={<Button>筛选</Button>}
>
  筛选条件
</Popover>
```

### 定位到其他元素

面板默认相对触发元素定位。需要相对其他元素定位时，将该元素作为 `anchorProps` 的 `children` 传入，它会渲染在触发元素之前。

```tsx
<Popover
  anchorProps={{ children: <span>项目名称</span> }}
  aria-label="重命名"
  trigger={<Button>重命名</Button>}
>
  重命名项目
</Popover>
```

### 尺寸

`size` 影响内边距、字号和箭头。

| 尺寸  | 内边距 | 字号 |
| ----- | ------ | ---- |
| `xs`  | 12px   | 10px |
| `sm`  | 14px   | 12px |
| `md`  | 16px   | 14px |
| `lg`  | 18px   | 16px |
| `xl`  | 20px   | 18px |
| `2xl` | 22px   | 20px |

### 自定义样式

`className` 作用于面板，其他部分使用 `classNames`。

```tsx
<Popover
  showArrow
  className="w-80"
  classNames={{ arrow: 'fill-primary', title: 'text-primary' }}
  title="尺寸"
  trigger={<Button>编辑尺寸</Button>}
>
  内容
</Popover>
```

### 组合使用

使用 `PopoverClose` 可以从内容中关闭面板。`size` 不通过 context 共享，需要分别传给各部分。`PopoverContent` 不包含 Portal，需要渲染到 `document.body` 时，请用 `PopoverPortal` 包裹。

```tsx
<PopoverRoot>
  <PopoverTrigger asChild>
    <Button>编辑尺寸</Button>
  </PopoverTrigger>
  <PopoverPortal>
    <PopoverContent size="lg">
      <PopoverHeader size="lg">
        <PopoverTitle>尺寸</PopoverTitle>
        <PopoverDescription>设置图层的尺寸。</PopoverDescription>
      </PopoverHeader>
      内容
      <PopoverClose asChild>
        <Button>完成</Button>
      </PopoverClose>
      <PopoverArrow size="lg" />
    </PopoverContent>
  </PopoverPortal>
</PopoverRoot>
```

## API

### Popover

同时支持下方 `PopoverContent` 的属性。

| 属性               | 类型                                            | 默认值          | 说明                                                                                    |
| ------------------ | ----------------------------------------------- | --------------- | --------------------------------------------------------------------------------------- |
| `trigger`          | `ReactNode`                                     | -               | 打开面板的元素，须为单个 React 元素                                                     |
| `title`            | `ReactNode`                                     | -               | 面板顶部的标题                                                                          |
| `description`      | `ReactNode`                                     | -               | 标题下方的说明                                                                          |
| `children`         | `ReactNode`                                     | -               | 面板内容                                                                                |
| `closeIcon`        | `ReactNode`                                     | -               | 关闭按钮，须为单个 React 元素                                                           |
| `showArrow`        | `boolean`                                       | `false`         | 是否显示箭头                                                                            |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`          | 内边距、字号和箭头大小                                                                  |
| `open`             | `boolean`                                       | -               | 打开状态（受控）                                                                        |
| `defaultOpen`      | `boolean`                                       | `false`         | 初始打开状态（非受控）                                                                  |
| `onOpenChange`     | `(open: boolean) => void`                       | -               | 打开状态变化时触发                                                                      |
| `modal`            | `boolean`                                       | `false`         | 打开期间是否禁止操作页面其他部分                                                        |
| `container`        | `Element \| DocumentFragment \| null`           | `document.body` | Portal 渲染到的元素                                                                     |
| `disabledPortal`   | `boolean`                                       | `false`         | 是否不使用 Portal，在原位置渲染面板                                                     |
| `forceMount`       | `true`                                          | -               | 关闭时仍保留面板，需要自行隐藏；设置 `disabledPortal` 时无效                            |
| `forceMountPortal` | `true`                                          | -               | 与 `forceMount` 相同                                                                    |
| `className`        | `ClassValue`                                    | -               | 面板 class，与 `classNames.content` 同时设置时取代后者                                  |
| `classNames`       | `PopoverClassNames`                             | -               | 各插槽的 class                                                                          |
| `contentProps`     | `PopoverContentProps`                           | -               | 传给 `PopoverContent` 的属性，会覆盖 `Popover` 上的同名属性，`className` 和 `size` 除外 |
| `headerProps`      | `PopoverHeaderProps`                            | -               | 传给头部的属性                                                                          |
| `titleProps`       | `PopoverTitleProps`                             | -               | 传给标题的属性                                                                          |
| `descriptionProps` | `PopoverDescriptionProps`                       | -               | 传给说明的属性                                                                          |
| `arrowProps`       | `PopoverArrowProps`                             | -               | 传给箭头的属性                                                                          |
| `arrowWidth`       | `number`                                        | -               | 箭头宽度，单位像素，默认随 `size` 变化                                                  |
| `arrowHeight`      | `number`                                        | -               | 箭头高度，单位像素，默认随 `size` 变化                                                  |
| `anchorProps`      | `PopoverAnchorProps`                            | -               | 渲染一个锚点，并让面板相对它定位                                                        |

`ref` 指向面板元素。

### PopoverContent

同时支持 Radix `Popover.Content` 的其他属性，如 `alignOffset`、`collisionPadding`、`onOpenAutoFocus`。

| 属性              | 类型                                            | 默认值     | 说明                             |
| ----------------- | ----------------------------------------------- | ---------- | -------------------------------- |
| `side`            | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'bottom'` | 面板出现在哪一侧                 |
| `align`           | `'start' \| 'center' \| 'end'`                  | `'center'` | 与触发元素或锚点的对齐方式       |
| `sideOffset`      | `number`                                        | `5`        | 与触发元素或锚点的距离，单位像素 |
| `avoidCollisions` | `boolean`                                       | `true`     | 空间不足时是否调整位置           |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | 内边距和字号                     |
| `className`       | `ClassValue`                                    | -          | 面板 class                       |

### classNames 插槽

| Slot          | 对应元素                            |
| ------------- | ----------------------------------- |
| `content`     | 面板                                |
| `header`      | 标题和说明的容器                    |
| `title`       | 标题                                |
| `description` | 说明                                |
| `arrow`       | 箭头                                |
| `anchor`      | 锚点，仅在设置 `anchorProps` 时渲染 |

## 无障碍

- 面板的角色为 `dialog`，`title` 和 `description` 会作为它的名称和说明播报；没有 `title` 时，请设置 `aria-label`。
- 请使用按钮等可聚焦的触发元素；只有图标的关闭按钮需要设置 `aria-label`。
- 打开时焦点移入面板，按 `Esc` 关闭后回到触发元素。

## 注意事项

- `headerProps`、`titleProps`、`descriptionProps`、`arrowProps` 和 `anchorProps` 中的 `className` 会取代对应的 `classNames`，而不是合并。
- 可通过 `ConfigProvider` 的 `popover` 统一设置所有气泡卡片的 `className`、`classNames`、`showArrow` 和 `size`。
