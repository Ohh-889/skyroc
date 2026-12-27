# Divider 分隔线

[English](./README.md) | 简体中文

用于分隔内容的线条，支持水平和垂直方向，可附带标签。基于 [Radix UI Separator](https://www.radix-ui.com/primitives/docs/components/separator) 封装，使用 `tailwind-variants` 管理样式。

- **`Divider`**：分隔线，设置 `children`、`leading` 或 `trailing` 时会显示标签，适合大多数场景。
- **`DividerRoot` / `DividerLabel`**：线条和标签，用于自行组合。

## 使用

```tsx
import { Divider } from '@skyroc/web-ui';

const Demo = () => (
  <div className="space-y-6">
    <Divider />
    <Divider>其他登录方式</Divider>
  </div>
);
```

### 垂直方向

垂直分隔线的高度与父元素一致，因此父元素需要有固定高度。

```tsx
<div className="flex h-5 items-center gap-4">
  <span>文档</span>
  <Divider orientation="vertical" />
  <span>博客</span>
</div>
```

在没有固定高度的 flex 行中，可改为拉伸分隔线：`className="h-auto self-stretch"`。

### 线条样式

`border` 可设为 `solid`、`dashed` 或 `dotted`。

```tsx
<Divider border="dashed">草稿</Divider>
```

### 标签位置

`align` 控制标签在分隔线上的位置。

| 对齐     | 水平       | 垂直     |
| -------- | ---------- | -------- |
| `start`  | 靠近起始端 | 靠近顶部 |
| `center` | 居中       | 居中     |
| `end`    | 靠近末尾   | 靠近底部 |

```tsx
<Divider align="start">账号</Divider>
```

### 图标

`leading` 和 `trailing` 分别显示在标签文字的前后。

```tsx
<Divider leading={<Star className="size-4" />}>精选</Divider>
```

### 尺寸

`size` 控制标签的字号和间距，不影响线条。

| 尺寸  | 字号 |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 24px |

### 自定义样式

`className` 作用于线条，可用来设置外边距或颜色；标签使用 `classNames.label`。

标签用页面背景色遮住线条。放在其他背景上时，请为标签设置相同的背景色：

```tsx
<div className="bg-muted p-4">
  <Divider
    className="my-4 border-primary"
    classNames={{ label: 'bg-muted text-primary' }}
  >
    最新
  </Divider>
</div>
```

### 组合子组件

两个子组件需要传入相同的 `orientation`。

```tsx
<DividerRoot orientation="horizontal">
  <DividerLabel
    align="end"
    orientation="horizontal"
  >
    更多
  </DividerLabel>
</DividerRoot>
```

## API

### Divider

其他原生 `div` 属性会传给根元素。

| 属性          | 类型                                            | 默认值         | 说明                                   |
| ------------- | ----------------------------------------------- | -------------- | -------------------------------------- |
| `children`    | `ReactNode`                                     | -              | 标签文字                               |
| `orientation` | `'horizontal' \| 'vertical'`                    | `'horizontal'` | 分隔线方向                             |
| `border`      | `'solid' \| 'dashed' \| 'dotted'`               | `'solid'`      | 线条样式                               |
| `align`       | `'start' \| 'center' \| 'end'`                  | `'center'`     | 标签在分隔线上的位置                   |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`         | 标签的字号与间距                       |
| `leading`     | `ReactNode`                                     | -              | 标签文字之前的内容                     |
| `trailing`    | `ReactNode`                                     | -              | 标签文字之后的内容                     |
| `decorative`  | `boolean`                                       | `false`        | 不向屏幕阅读器暴露分隔线角色           |
| `className`   | `ClassValue`                                    | -              | 根元素 class，会取代 `classNames.root` |
| `classNames`  | `DividerUi`                                     | -              | 各插槽的 class                         |

### 子组件

| 子组件         | 元素   | 主要属性                                                      |
| -------------- | ------ | ------------------------------------------------------------- |
| `DividerRoot`  | `div`  | `orientation`、`border`、`decorative`、`className`、`asChild` |
| `DividerLabel` | `span` | `align`、`orientation`、`size`、`className`                   |

### classNames 插槽

| Slot    | 对应元素     |
| ------- | ------------ |
| `root`  | 线条         |
| `label` | 线条上的标签 |

## 无障碍

- 根元素的角色是 `separator`，屏幕阅读器可能会跳过其中的文字。标签内容重要时，请设置 `decorative`，使其作为普通文字被读取。
- 线条仅用于装饰时，也请设置 `decorative`。

## 注意事项

- 水平标签不会换行，并以所在位置为中心，因此 `align` 为 `start` 或 `end` 时，过长的标签可能超出线条，请保持简短。
- 可通过 `ConfigProvider` 的 `divider` 统一设置所有分隔线的 `className`、`classNames`、`orientation` 和 `size`。
