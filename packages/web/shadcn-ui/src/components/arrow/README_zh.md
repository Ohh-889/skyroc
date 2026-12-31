# Arrow 箭头

[English](./README.md) | 简体中文

让浮层指向触发元素的 SVG 箭头。直接转出 Radix UI 的箭头，不带任何样式。

需要为文字提示、弹出框或悬停卡片添加箭头时，请使用 [`Tooltip`](../tooltip)、[`Popover`](../popover) 或 [`HoverCard`](../hover-card) 的 `showArrow`，它们会处理箭头的定位。自行实现浮层时再使用 `Arrow`。

## 使用

箭头默认朝下。用 `width` 和 `height` 设置尺寸，用 `fill-*` 设置颜色。

```tsx
import { Arrow } from '@skyroc/web-ui';

const Demo = () => (
  <div className="relative w-fit rounded-md bg-primary px-3 py-2 text-primary-foreground">
    已保存
    <Arrow
      aria-hidden
      className="absolute top-full left-1/2 -translate-x-1/2 fill-primary"
      height={6}
      width={12}
    />
  </div>
);
```

### 方向

通过旋转让箭头朝向其他方向。

```tsx
<Arrow className="rotate-180 fill-popover" />
```

## API

### Arrow

同时支持其他原生 `<svg>` 属性，`ref` 指向 `<svg>` 元素。

| 属性        | 类型               | 默认值  | 说明                               |
| ----------- | ------------------ | ------- | ---------------------------------- |
| `width`     | `number \| string` | `10`    | 宽度                               |
| `height`    | `number \| string` | `5`     | 高度                               |
| `className` | `string`           | -       | `<svg>` 的 class，也用于设置颜色   |
| `asChild`   | `boolean`          | `false` | 渲染为子元素，而不是内置的 `<svg>` |

## 无障碍

- 箭头仅作装饰，请添加 `aria-hidden`，让屏幕阅读器跳过。

## 注意事项

- `Arrow` 不会自行定位，也不会跟随浮层的方向变化。
- `viewBox` 和 `preserveAspectRatio` 是固定的，箭头会拉伸填满 `width` 和 `height`。
- 未设置 `asChild` 时，`children` 会被忽略。
