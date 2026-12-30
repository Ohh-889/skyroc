# Skeleton 骨架屏

[English](./README.md) | 简体中文

内容加载时显示的占位图形。使用 `tailwind-variants` 管理样式。

有两种使用方式：

- **`Skeleton`**：单个占位块，自行设置尺寸和形状来贴合内容。
- **`SkeletonContainer`**：包裹现有布局，`loading` 为 `true` 时根据布局自动生成占位。

表示操作正在进行时，请使用 [`Spinner`](../spinner)；进度已知时，请使用 [`Progress`](../progress)；没有内容可展示时，请使用 [`Empty`](../empty)。

## 使用

```tsx
import { Skeleton } from '@skyroc/web-ui';

const Demo = () => (
  <div className="flex items-center gap-4">
    <Skeleton className="size-12 rounded-full" />
    <div className="space-y-2">
      <Skeleton className="h-4 w-60" />
      <Skeleton className="h-4 w-40" />
    </div>
  </div>
);
```

`Skeleton` 自身没有高度，请始终通过 `className` 设置。

需要替换单个元素时，用它包裹该元素并设置 `loading`。`loading` 为 `false` 时只渲染 `children`。

```tsx
<Skeleton
  className="h-5 w-32"
  loading={isLoading}
>
  <span>{user?.name}</span>
</Skeleton>
```

### 根据布局生成

`loading` 为 `true` 时，`SkeletonContainer` 将内容替换为占位；为 `false` 时渲染 `children`。

```tsx
<SkeletonContainer loading={isLoading}>
  <div className="flex items-center gap-4">
    <img
      alt=""
      className="size-12 rounded-full"
      src={user?.avatar}
    />
    <div>
      <h3>{user?.name}</h3>
      <p>{user?.bio}</p>
    </div>
  </div>
</SkeletonContainer>
```

加载期间 `children` 仍会求值，请处理数据为空的情况，例如使用 `user?.name`。列表需要提供占位项，空数组不会生成任何占位。

不同元素的处理方式如下：

| 元素                                 | 占位效果                                            |
| ------------------------------------ | --------------------------------------------------- |
| 文本，如 `p`、`h3`、`span`           | 一个长条，宽度根据文字长度估算；没有文字时撑满宽度  |
| 原生媒体元素，如 `img`、`svg`        | 一个色块，保留 `className` 和尺寸                   |
| 原生控件，如 `button`、`input`       | 一个色块，保留 `className`，宽度至少 80px           |
| 有子元素的容器，如 `div`、`ul`       | 保持原样，继续处理子元素                            |
| 没有子元素的容器                     | 一个色块，保留 `className`                          |
| React 组件，如 `Button` 和自定义组件 | 整体替换为一个色块，保留 `className`，宽度至少 80px |

### 保留部分元素

给元素设置 `key` 并加入 `excludeKeys`，即可保持原样。该元素仍然可见，但加载期间无法点击。

```tsx
<SkeletonContainer
  excludeKeys={['action']}
  loading={isLoading}
>
  <div className="flex items-center justify-between">
    <p>{task?.title}</p>
    <Button key="action">立即处理</Button>
  </div>
</SkeletonContainer>
```

### 动画

`animation` 可选 `pulse`、`wave` 和 `none`。`Skeleton` 固定使用 `pulse`，传入 `className="animate-none"` 可关闭。

`wave` 为横向扫光效果，由 `@skyroc/tailwind-plugin` 提供。

```tsx
<SkeletonContainer
  animation="wave"
  loading={isLoading}
>
  <h3>{article?.title}</h3>
  <p>{article?.summary}</p>
</SkeletonContainer>
```

### 颜色与圆角

`skeletonColor` 和 `skeletonRadius` 接收 CSS 值，对所有自动生成的占位生效。

```tsx
<SkeletonContainer
  loading={isLoading}
  skeletonColor="hsl(var(--primary) / 0.18)"
  skeletonRadius="999px"
>
  <p>{summary}</p>
</SkeletonContainer>
```

单个 `Skeleton` 请使用 `className`，例如 `bg-primary/20 rounded-full`。

## API

### Skeleton

同时支持原生 `div` 的属性，这些属性会传给占位块，占位块仅在加载期间存在。

| 属性        | 类型         | 默认值 | 说明                              |
| ----------- | ------------ | ------ | --------------------------------- |
| `className` | `ClassValue` | -      | 占位块的尺寸、形状和颜色          |
| `loading`   | `boolean`    | `true` | 是否用占位块替换 `children`       |
| `children`  | `ReactNode`  | -      | `loading` 为 `false` 时渲染的内容 |

### SkeletonContainer

同时支持原生 `div` 的属性，这些属性会传给外层容器，该容器仅在加载期间存在。

| 属性             | 类型                          | 默认值     | 说明                                             |
| ---------------- | ----------------------------- | ---------- | ------------------------------------------------ |
| `children`       | `ReactNode`                   | -          | 要展示的内容，同时用于生成占位                   |
| `loading`        | `boolean`                     | `false`    | 是否用占位替换内容                               |
| `animation`      | `'pulse' \| 'wave' \| 'none'` | `'pulse'`  | 占位动画                                         |
| `excludeKeys`    | `string[]`                    | `[]`       | 需要保持原样的元素的 `key`                       |
| `depth`          | `number`                      | `Infinity` | 处理的嵌套层级，最外层为 `0`，更深的内容保持可见 |
| `skeletonColor`  | `string`                      | -          | 占位的背景色                                     |
| `skeletonRadius` | `string`                      | -          | 占位的圆角                                       |
| `className`      | `ClassValue`                  | -          | 外层容器的 class                                 |

## 无障碍

- 加载期间，`SkeletonContainer` 的外层容器会设置 `aria-busy="true"` 和 `aria-live="polite"`。
- `Skeleton` 不添加 ARIA 属性，请在正在加载的区域上设置 `aria-busy`。
- 动画不会响应系统的「减弱动态效果」设置。使用 `Skeleton` 时可添加 `motion-reduce:animate-none`。

## 注意事项

- `SkeletonContainer` 不会处理 React 组件的内部结构。直接包裹整个 `Card` 或 `<UserCard />` 只会得到一个色块，请将它放在组件内部使用。
- 图标等小尺寸组件的占位宽度也至少为 80px。在其 `className` 中添加 `min-w-0` 可保留原有宽度。
- 加载结束后外层容器会被移除。布局相关的 class 请加在 `SkeletonContainer` 外部的元素上，否则布局会跳动。
- 被排除的组件需要将未知属性传给 DOM 元素，因为组件通过 `data-skeleton-exclude` 标记它，否则其背景和边框会被隐藏。超出 `depth` 的组件同理。
