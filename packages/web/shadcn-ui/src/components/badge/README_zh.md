# Badge 徽标

[English](./README.md) | 简体中文

在按钮、图标等元素的角上附加圆点、数量或简短文字。使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Badge`**：包裹目标元素并传入 `content`，适合大多数场景。
- **`BadgeRoot` / `BadgeContent`**：需要完全控制结构时，自行组合各部分。

## 使用

```tsx
import { Badge, Button } from '@skyroc/web-ui';

const Demo = () => (
  <div className="flex gap-4">
    <Badge content="5">
      <Button>收件箱</Button>
    </Badge>
  </div>
);
```

根元素的宽度与目标元素一致，徽标会贴在目标元素的角上。目标元素需要撑满宽度时，请加上 `className="w-full"`。

### 圆点

不传 `content` 时，徽标显示为圆点。

```tsx
<Badge color="destructive">
  <Button>消息</Button>
</Badge>
```

### 数量

`Badge` 没有最大值设置，数量为 0 时也不会自动隐藏。请自行格式化内容并控制 `open`。

```tsx
<Badge
  content={count > 99 ? '99+' : count}
  open={count > 0}
>
  <Button>收件箱</Button>
</Badge>
```

### 尺寸

| 尺寸  | 最小高度 |
| ----- | -------- |
| `xs`  | 8px      |
| `sm`  | 10px     |
| `md`  | 12px     |
| `lg`  | 14px     |
| `xl`  | 16px     |
| `2xl` | 20px     |

圆点的宽高相等。有 `content` 时，徽标会随文字撑开。

### 自定义样式

```tsx
<Badge
  classNames={{
    content: 'ring-2 ring-background',
    root: 'mt-2'
  }}
  content="新"
  position="bottom-right"
>
  <Button>功能</Button>
</Badge>
```

### 组合使用

`color`、`position`、`size` 传给 `BadgeContent`。这种方式还可以给徽标本身设置原生属性。

```tsx
<BadgeRoot>
  <Button>服务器</Button>
  <BadgeContent
    aria-label="在线"
    color="success"
    role="img"
    size="lg"
  />
</BadgeRoot>
```

## API

### Badge

同时支持原生 `div` 的属性，这些属性和 `ref` 都会传给根元素。

| 属性         | 类型                                                                                                    | 默认值        | 说明                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------- |
| `children`   | `ReactNode`                                                                                             | -             | 徽标附着的元素                                        |
| `content`    | `ReactNode`                                                                                             | -             | 徽标内容，不传时显示为圆点                            |
| `open`       | `boolean`                                                                                               | `true`        | 是否渲染徽标，`children` 始终渲染                     |
| `color`      | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`   | 主题颜色                                              |
| `position`   | `'top-right' \| 'top-left' \| 'bottom-right' \| 'bottom-left'`                                          | `'top-right'` | 徽标所在的角，徽标中心与该角对齐                      |
| `size`       | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`        | 徽标大小与字号                                        |
| `className`  | `ClassValue`                                                                                            | -             | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames` | `BadgeUi`                                                                                               | -             | 各 slot 的 class                                      |

### 子组件

| 子组件         | 元素   | 说明                                                               |
| -------------- | ------ | ------------------------------------------------------------------ |
| `BadgeRoot`    | `div`  | 定位容器，支持 `className` 和原生属性                              |
| `BadgeContent` | `span` | 徽标本身，支持 `color`、`position`、`size`、`className` 和原生属性 |

### classNames 插槽

| Slot      | 对应元素 |
| --------- | -------- |
| `root`    | 定位容器 |
| `content` | 徽标本身 |

## 注意事项

- 圆点没有文字，屏幕阅读器无法播报。请在目标元素的标签中说明状态，如 `aria-label="消息，有未读"`。
- 在从右到左的布局中，`position` 会左右镜像，`top-right` 会显示在左上角。通过 `classNames.content` 调整偏移时，请使用 `start-*` / `end-*`，不要用 `left-*` / `right-*`。
- 给头像附加状态时，请使用 [`Avatar`](../avatar/README_zh.md) 的 `badge` 属性。
