# Spinner 加载指示器

[English](./README.md) | 简体中文

旋转的图标，表示操作正在进行，如保存、提交。基于 [Lucide](https://lucide.dev/icons/loader-circle) 的 `Loader2` 图标封装，使用 `tailwind-variants` 管理样式。

进度已知时，请使用 [`Progress`](../progress)；内容加载占位请使用 [`Skeleton`](../skeleton)。

## 使用

```tsx
import { Spinner } from '@skyroc/web-ui';

const Demo = () => <Spinner />;
```

`Spinner` 自身没有加载状态，请只在操作进行时渲染。

```tsx
{
  isSaving && <Spinner />;
}
```

### 尺寸

`size` 调整图标的宽高。

| 尺寸  | 宽高 |
| ----- | ---- |
| `xs`  | 12px |
| `sm`  | 14px |
| `md`  | 16px |
| `lg`  | 20px |
| `xl`  | 24px |
| `2xl` | 28px |

需要其他尺寸时，请使用 `className`，例如 `size-10`。

### 颜色

图标继承文字颜色，通过 `text-*` 修改，没有 `color` 属性。

```tsx
<Spinner className="text-primary" />
```

### 搭配文字

旁边的文字已经说明状态时，请添加 `aria-hidden`，避免重复播报。

```tsx
<div
  className="flex items-center gap-2"
  role="status"
>
  <Spinner aria-hidden />
  <span>保存中...</span>
</div>
```

### 在按钮中使用

[`Button`](../button) 的 `loading` 属性会显示旋转图标并禁用按钮。需要调整图标的尺寸或位置时再使用 `Spinner`，例如放在文字后面。

```tsx
<Button
  disabled
  trailing={<Spinner aria-hidden />}
>
  保存中...
</Button>
```

## API

### Spinner

同时支持原生 `svg` 的属性和 `strokeWidth` 等 Lucide 图标属性（`color` 除外），这些属性和 `ref` 都会传给 `svg` 元素。

| 属性         | 类型                                            | 默认值      | 说明                             |
| ------------ | ----------------------------------------------- | ----------- | -------------------------------- |
| `size`       | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | 图标宽高                         |
| `className`  | `ClassValue`                                    | -           | 图标的 class，也用于设置图标颜色 |
| `aria-label` | `string`                                        | `'Loading'` | 屏幕阅读器读取的名称             |

## 无障碍

- 图标的角色为 `status`，名称为 `Loading`。请用 `aria-label` 翻译名称，或改为更具体的说明。
- 状态元素与内容同时插入页面时，屏幕阅读器可能不会播报。需要确保播报时，请让 `role="status"` 元素常驻页面，只更新其中的文字。
- 动画不会响应系统的「减弱动态效果」设置，添加 `motion-reduce:animate-none` 可停止动画。

## 注意事项

- `size` 只接受上述取值，不能像 Lucide 图标那样传入数字。
- 可通过 `ConfigProvider` 的 `spinner` 统一设置所有 `Spinner` 的 `className` 和 `size`。`Button` 内置的旋转图标不是 `Spinner`，不受影响。
