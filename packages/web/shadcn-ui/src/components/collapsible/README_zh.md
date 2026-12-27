# Collapsible 折叠面板

[English](./README.md) | 简体中文

展开或收起一段内容。基于 [Radix UI Collapsible](https://www.radix-ui.com/primitives/docs/components/collapsible) 构建，使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Collapsible`**：通过 `content` 传入可折叠的内容，通过 `children` 传入始终显示的内容，适合大多数场景。
- **`CollapsibleRoot` / `CollapsibleTrigger` / `CollapsibleContent`**：需要完全控制结构时，自行组合各部分。

需要一组相关联的面板时，请使用 [`Accordion`](../accordion)。

## 使用

`children` 始终显示，其中应包含 `CollapsibleTrigger`。`content` 渲染在它之后。

```tsx
import { ButtonIcon, Collapsible, CollapsibleTrigger } from '@skyroc/web-ui';
import { ChevronsUpDown } from 'lucide-react';

const Demo = () => (
  <Collapsible content={<p>5 月 12 日发货，5 月 15 日送达。</p>}>
    <div className="flex items-center justify-between">
      <span>订单 #4189</span>

      <CollapsibleTrigger asChild>
        <ButtonIcon aria-label="展开或收起详情">
          <ChevronsUpDown />
        </ButtonIcon>
      </CollapsibleTrigger>
    </div>
  </Collapsible>
);
```

`CollapsibleTrigger` 是没有样式的 `button`。设置 `asChild` 可改用自己的按钮。

### 默认展开

```tsx
<Collapsible
  content={<p>详情</p>}
  defaultOpen
>
  <CollapsibleTrigger>切换</CollapsibleTrigger>
</Collapsible>
```

### 受控模式

```tsx
const [open, setOpen] = useState(false);

<Collapsible
  content={<p>详情</p>}
  open={open}
  onOpenChange={setOpen}
>
  <CollapsibleTrigger>{open ? '收起详情' : '展开详情'}</CollapsibleTrigger>
</Collapsible>;
```

### 根据状态设置样式

根元素、触发器和内容区都带有 `data-state`，值为 `open` 或 `closed`。例如展开时旋转图标：

```tsx
<CollapsibleTrigger className="flex items-center gap-1 [&[data-state=open]>svg]:rotate-180">
  详情
  <ChevronDown className="size-4 transition-transform" />
</CollapsibleTrigger>
```

### 保持内容挂载

收起后内容会从页面中移除，其中的状态（如输入框里的文字）也会丢失。设置 `forceMountContent` 可保持挂载，但收起后内容仍会显示，需要通过 class 隐藏：

```tsx
<Collapsible
  classNames={{ content: 'data-[state=closed]:hidden' }}
  content={<Input placeholder="备注" />}
  forceMountContent
>
  <CollapsibleTrigger>备注</CollapsibleTrigger>
</Collapsible>
```

以这种方式隐藏时，没有收起动画。

### 自定义结构

自行组合各部分可调整顺序，例如将触发器放到内容下方。

```tsx
<CollapsibleRoot>
  <p>摘要</p>
  <CollapsibleContent>
    <p>完整说明</p>
  </CollapsibleContent>
  <CollapsibleTrigger>查看更多</CollapsibleTrigger>
</CollapsibleRoot>
```

## API

### Collapsible

其余原生 `div` 属性会传给根元素。

| 属性                | 类型                                            | 默认值  | 说明                                   |
| ------------------- | ----------------------------------------------- | ------- | -------------------------------------- |
| `children`          | `ReactNode`                                     | -       | 始终显示的内容，包括触发器             |
| `content`           | `ReactNode`                                     | -       | 展开后显示的内容                       |
| `open`              | `boolean`                                       | -       | 是否展开（受控）                       |
| `defaultOpen`       | `boolean`                                       | `false` | 初始是否展开（非受控）                 |
| `onOpenChange`      | `(open: boolean) => void`                       | -       | 展开或收起时触发                       |
| `disabled`          | `boolean`                                       | `false` | 禁用触发器                             |
| `forceMountContent` | `true`                                          | -       | 收起后保持内容挂载                     |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | -       | 字号，不设置时继承父元素               |
| `className`         | `ClassValue`                                    | -       | 根元素 class，会取代 `classNames.root` |
| `classNames`        | `CollapsibleClassNames`                         | -       | 各插槽的 class                         |

### 子组件

| 子组件               | 元素     | 主要属性                                                                          |
| -------------------- | -------- | --------------------------------------------------------------------------------- |
| `CollapsibleRoot`    | `div`    | `open`、`defaultOpen`、`onOpenChange`、`disabled`、`size`、`className`、`asChild` |
| `CollapsibleTrigger` | `button` | `className`、`asChild`                                                            |
| `CollapsibleContent` | `div`    | `forceMount`、`className`、`asChild`                                              |

### classNames 插槽

| Slot      | 对应元素       |
| --------- | -------------- |
| `root`    | 最外层容器     |
| `content` | 可折叠的内容区 |

## 无障碍

- 触发器会设置 `aria-expanded`，展开时还会设置 `aria-controls`。按 `Enter` 或 `Space` 可切换。
- 触发器只有图标时，需要设置 `aria-label`。

## 注意事项

- 动画通过改变内容区的高度实现。垂直内边距请加在 `content` 内部的元素上，不要加在 `classNames.content` 上，否则展开和收起时内容会跳动。
- 内容区会裁剪溢出部分，边缘的阴影和焦点环可能显示不全，可在内部添加内边距留出空间。
- 可通过 `ConfigProvider` 的 `collapsible` 统一设置所有折叠面板的 `className`、`classNames` 和 `disabled`。
