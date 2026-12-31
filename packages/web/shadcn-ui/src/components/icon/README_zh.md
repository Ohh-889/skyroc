# Icon 图标

[English](./README.md) | 简体中文

渲染 Iconify 中的 SVG 图标。传入 [Iconify 图标集](https://icon-sets.iconify.design/)中任意图标的名称即可。基于 [`@iconify/react`](https://iconify.design/docs/icon-components/react/) 封装。

需要只显示图标的按钮时，请使用 [`Button`](../button) 中的 `ButtonIcon`，它支持同样的图标名称。

## 使用

图标名称由图标集前缀和图标名组成，用冒号分隔。

```tsx
import { Icon } from '@skyroc/web-ui';

const Demo = () => <Icon icon="lucide:settings" />;
```

### 尺寸

图标默认宽高为 `1.25em`，会跟随字号变化。需要固定尺寸时设置 `width` 和 `height`。

```tsx
<Icon
  height={24}
  icon="lucide:settings"
  width={24}
/>
```

### 颜色

单色图标继承文字颜色，可用 `text-*` 或 `color` 设置。自带配色的图标（如 `logos:react`）保持原有颜色。

```tsx
<Icon
  className="text-primary"
  icon="lucide:heart"
/>
```

### 动画与变换

```tsx
<Icon
  className="animate-spin"
  icon="lucide:loader-circle"
/>

<Icon
  icon="lucide:arrow-up"
  rotate={1}
/>

<Icon
  flip="horizontal"
  icon="lucide:log-out"
/>
```

## API

### Icon

同时支持其他 Iconify 属性和原生 `<svg>` 属性。

| 属性        | 类型                     | 默认值     | 说明                                                    |
| ----------- | ------------------------ | ---------- | ------------------------------------------------------- |
| `icon`      | `IconifyIcon \| string`  | 必填       | 图标名称或图标数据                                      |
| `width`     | `string \| number`       | `'1.25em'` | 宽度                                                    |
| `height`    | `string \| number`       | `'1.25em'` | 高度                                                    |
| `color`     | `string`                 | -          | 任意 CSS 颜色                                           |
| `inline`    | `boolean`                | `false`    | 与文字基线对齐                                          |
| `rotate`    | `string \| number`       | -          | 旋转，可传角度（如 `'90deg'`）或 90° 的倍数             |
| `flip`      | `string`                 | -          | `'horizontal'`、`'vertical'` 或 `'horizontal,vertical'` |
| `fallback`  | `ReactNode`              | -          | 图标加载完成前显示的内容                                |
| `ssr`       | `boolean`                | `false`    | 图标数据已就绪时立即渲染                                |
| `onLoad`    | `(name: string) => void` | -          | 图标数据加载完成时触发                                  |
| `className` | `string`                 | -          | 图标 class                                              |

## 无障碍

- 图标默认带有 `aria-hidden`，旁边有文字时无需处理。
- 只有图标时，请为外层控件设置名称。需要为图标本身命名时，须同时设置 `aria-label` 和 `aria-hidden={false}`，只设置 `aria-label` 不会生效。

## 注意事项

- 图标数据在运行时从 Iconify 公共 API 加载，因此首次渲染或离线时不显示内容。如需避免请求，请向 `icon` 传入图标数据，或用 `@iconify/react` 的 `addCollection` 注册图标集。
- 图标名称写错时不会报错，只是不渲染内容，请在 Iconify 网站上核对名称。
- `size-*` 可以调整图标大小，但 `text-*` 字号只有在 `width` 和 `height` 使用 `em` 时才会影响图标。
- `ConfigProvider` 的 `icon` 可统一设置所有图标的 `className`、`color`、`height`、`inline` 和 `width`。
