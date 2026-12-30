# Toggle 切换按钮

[English](./README.md) | 简体中文

点击后保持按下，再次点击恢复的按钮，如文本编辑器中的加粗。基于 [Radix UI Toggle](https://www.radix-ui.com/primitives/docs/components/toggle) 封装，使用 `tailwind-variants` 管理样式。

一组相关的切换按钮请使用 [`ToggleGroup`](../toggle-group)；开启或关闭设置请使用 [`Switch`](../switch)；没有按下状态的操作请使用 [`Button`](../button)。

## 使用

```tsx
import { Toggle } from '@skyroc/web-ui';
import { Bold } from 'lucide-react';
import { useState } from 'react';

const Demo = () => {
  const [pressed, setPressed] = useState(false);

  return (
    <Toggle
      aria-label="加粗"
      pressed={pressed}
      onPressedChange={setPressed}
    >
      <Bold className="size-4" />
    </Toggle>
  );
};
```

不需要控制状态时，使用 `defaultPressed` 即可。

### 变体

`variant` 可选 `ghost` 和 `outline`。`outline` 带有边框和阴影，单独使用时更容易看出是按钮。

```tsx
<Toggle variant="outline">显示网格</Toggle>
```

### 尺寸

`size` 调整高度、水平内边距和文字大小，不会改变图标大小。

| 尺寸  | 高度 | 水平内边距 |
| ----- | ---- | ---------- |
| `xs`  | 24px | 6px        |
| `sm`  | 28px | 8px        |
| `md`  | 32px | 16px       |
| `lg`  | 36px | 24px       |
| `xl`  | 40px | 32px       |
| `2xl` | 48px | 40px       |

需要正方形的图标按钮时，请设置宽度并去掉内边距。

```tsx
<Toggle
  aria-label="加粗"
  className="w-8 px-0"
>
  <Bold className="size-4" />
</Toggle>
```

### 图标与文字

图标和文字之间没有内置间距，请通过 `className` 添加。

```tsx
<Toggle className="gap-2">
  <Bold className="size-4" />
  加粗
</Toggle>
```

### 自定义样式

按下时按钮带有 `data-state="on"`，否则为 `data-state="off"`，可据此设置不同状态的样式。

```tsx
<Toggle
  aria-label="收藏"
  className="data-[state=on]:bg-warning/10 data-[state=on]:text-warning data-[state=on]:hover:bg-warning/20"
>
  <Star className="size-4" />
</Toggle>
```

## API

### Toggle

同时支持原生 `button` 的属性，这些属性和 `ref` 都会传给按钮元素。

| 属性              | 类型                                            | 默认值    | 说明                                        |
| ----------------- | ----------------------------------------------- | --------- | ------------------------------------------- |
| `pressed`         | `boolean`                                       | -         | 是否按下（受控）                            |
| `defaultPressed`  | `boolean`                                       | `false`   | 初始是否按下（非受控）                      |
| `onPressedChange` | `(pressed: boolean) => void`                    | -         | 按下状态变化时触发                          |
| `disabled`        | `boolean`                                       | `false`   | 是否禁用                                    |
| `variant`         | `'ghost' \| 'outline'`                          | `'ghost'` | 视觉样式                                    |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`    | 尺寸                                        |
| `asChild`         | `boolean`                                       | `false`   | 渲染子元素而不是 `button`，并合并属性和行为 |
| `className`       | `ClassValue`                                    | -         | 按钮的 class                                |

## 无障碍

- 按钮带有 `aria-pressed`，屏幕阅读器会播报是否按下。
- 只包含图标时，请用 `aria-label` 设置名称。
- 名称不要随状态改变。例如始终使用「静音」，不要在「静音」和「取消静音」之间切换。
- 聚焦后按 `Space` 或 `Enter` 切换。

## 注意事项

- `onPressedChange` 接收的是新的状态，不是事件对象。
- `Toggle` 不是表单控件，状态不会随表单提交。需要提交时请使用 [`Switch`](../switch) 或 [`Checkbox`](../checkbox)。
- 可通过 `ConfigProvider` 的 `toggle` 统一设置所有 `Toggle` 的 `className`、`size` 和 `variant`，这些设置对 `ToggleGroup` 不生效。
