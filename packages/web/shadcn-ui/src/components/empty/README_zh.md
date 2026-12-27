# Empty 空状态

[English](./README.md) | 简体中文

没有内容可展示时的占位，例如空列表或搜索无结果。可包含图标、标题、描述和操作按钮。使用 `tailwind-variants` 管理样式。

有两种使用方式：

- **`Empty`**：传入 `media`、`title`、`description` 和 `children`，自动渲染完整结构，适合大多数场景。
- **`EmptyRoot` / `EmptyHeader` / `EmptyMedia` / `EmptyTitle` / `EmptyDescription` / `EmptyContent`**：需要完全控制结构时，自行组合各个子组件。

## 使用

```tsx
import { Button, Empty } from '@skyroc/web-ui';
import { FolderPlus } from 'lucide-react';

const Demo = () => (
  <Empty
    description="创建第一个项目，开始使用。"
    media={<FolderPlus />}
    mediaVariant="icon"
    title="还没有项目"
  >
    <Button>创建项目</Button>
  </Empty>
);
```

各部分都是可选的，不传则不渲染。

### 图标与插图

`media` 默认原样显示，适合插图和头像。设置 `mediaVariant="icon"` 后，图标会放在浅色方块中，方块和图标的大小跟随 `size`。

```tsx
<Empty
  media={<Inbox className="size-12 text-muted-foreground" />}
  title="没有消息"
/>
```

### 多个操作

`children` 默认纵向排列。如需横向排列，请在外面包一层容器。

```tsx
<Empty title="还没有项目">
  <div className="flex gap-2">
    <Button>创建项目</Button>
    <Button variant="outline">导入项目</Button>
  </div>
</Empty>
```

### 边框

默认没有边框，添加 `border` 可显示虚线边框。

```tsx
<Empty
  className="border"
  title="没有文件"
/>
```

### 尺寸

`size` 控制内边距、间距、字号，以及 `icon` 样式下的图标大小。

| 尺寸  | 标题字号 | 描述字号 | 图标方块 |
| ----- | -------- | -------- | -------- |
| `xs`  | 14px     | 10px     | 32px     |
| `sm`  | 16px     | 12px     | 36px     |
| `md`  | 18px     | 14px     | 40px     |
| `lg`  | 20px     | 16px     | 48px     |
| `xl`  | 20px     | 18px     | 56px     |
| `2xl` | 24px     | 20px     | 64px     |

`children` 中的按钮不跟随 `size`，需自行设置。

### 组合子组件

`size` 不通过 context 共享，需要分别传给各部分。

```tsx
<EmptyRoot>
  <EmptyHeader>
    <EmptyMedia variant="icon">
      <Inbox />
    </EmptyMedia>
    <EmptyTitle>没有消息</EmptyTitle>
    <EmptyDescription>收到的消息会显示在这里。</EmptyDescription>
  </EmptyHeader>
  <EmptyContent>
    <Button>刷新</Button>
  </EmptyContent>
</EmptyRoot>
```

## API

### Empty

同时支持原生 `div` 元素的属性。`ref` 指向根元素。

| 属性               | 类型                                            | 默认值      | 说明                                                  |
| ------------------ | ----------------------------------------------- | ----------- | ----------------------------------------------------- |
| `media`            | `ReactNode`                                     | -           | 标题上方的图标、头像或插图                            |
| `mediaVariant`     | `'default' \| 'icon'`                           | `'default'` | `media` 原样显示，或放在浅色方块中                    |
| `title`            | `ReactNode`                                     | -           | 标题                                                  |
| `description`      | `ReactNode`                                     | -           | 标题下方的描述，其中的直接子级链接带下划线            |
| `children`         | `ReactNode`                                     | -           | 头部下方的操作按钮或其他内容                          |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | 内边距、间距与字号                                    |
| `className`        | `ClassValue`                                    | -           | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`       | `EmptyClassNames`                               | -           | 各插槽的 class                                        |
| `headerProps`      | `EmptyHeaderProps`                              | -           | 传给 `EmptyHeader` 的属性                             |
| `mediaProps`       | `EmptyMediaProps`                               | -           | 传给 `EmptyMedia` 的属性                              |
| `titleProps`       | `EmptyTitleProps`                               | -           | 传给 `EmptyTitle` 的属性                              |
| `descriptionProps` | `EmptyDescriptionProps`                         | -           | 传给 `EmptyDescription` 的属性                        |
| `contentProps`     | `EmptyContentProps`                             | -           | 传给 `EmptyContent` 的属性                            |

### 子组件

所有子组件都渲染为 `div`，支持 `size`、`className` 和原生属性。

| 子组件             | 说明                                             |
| ------------------ | ------------------------------------------------ |
| `EmptyRoot`        | 外层容器，内容居中，在 flex 父容器中占满剩余空间 |
| `EmptyHeader`      | 图标、标题与描述的容器                           |
| `EmptyMedia`       | 图标或插图的容器，通过 `variant` 设置样式        |
| `EmptyTitle`       | 标题                                             |
| `EmptyDescription` | 描述                                             |
| `EmptyContent`     | 操作按钮的容器                                   |

### classNames 插槽

| Slot          | 对应元素               |
| ------------- | ---------------------- |
| `root`        | 外层容器               |
| `header`      | 图标、标题与描述的容器 |
| `media`       | `media` 的外层容器     |
| `title`       | 标题                   |
| `description` | 描述                   |
| `content`     | `children` 的外层容器  |

## 无障碍

- 标题是 `div`，不是标题元素。需要标题语义时，可设置 `titleProps={{ role: 'heading', 'aria-level': 2 }}`。

## 注意事项

- 头部和内容区的最大宽度均为 384px，可通过 `classNames.header` 和 `classNames.content` 修改。
- `titleProps`、`contentProps` 等属性中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 可通过 `ConfigProvider` 的 `empty` 统一设置所有 `Empty` 的 `className`、`classNames`、`mediaVariant` 和 `size`。
