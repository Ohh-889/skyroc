# ToggleGroup 切换按钮组

[English](./README.md) | 简体中文

一组相关的切换按钮，可按下一个或多个，如文字对齐、文字格式。基于 [Radix UI Toggle Group](https://www.radix-ui.com/primitives/docs/components/toggle-group) 封装，与 [`Toggle`](../toggle) 共用样式。

- **`ToggleGroup`**：根据 `items` 渲染按钮，满足大多数场景。
- **`ToggleGroupRoot` / `ToggleGroupItem`**：需要完全控制结构时，自行组合按钮。

只有一个按钮时，请使用 [`Toggle`](../toggle)；切换视图且始终有一项选中时，请使用 [`Segment`](../segment)；表单字段请使用 [`Radio`](../radio) 或 [`Checkbox`](../checkbox)。

## 使用

```tsx
import { ToggleGroup } from '@skyroc/web-ui';
import { useState } from 'react';

const items = [
  { label: '左对齐', value: 'left' },
  { label: '居中', value: 'center' },
  { label: '右对齐', value: 'right' }
];

const Demo = () => {
  const [align, setAlign] = useState('left');

  return (
    <ToggleGroup
      aria-label="文字对齐"
      items={items}
      type="single"
      value={align}
      onValueChange={setAlign}
    />
  );
};
```

`type` 必填。不需要控制状态时，使用 `defaultValue` 即可。

### 始终保留一项

`type="single"` 时，点击已按下的按钮会取消选中，`onValueChange` 收到空字符串。忽略空值即可始终保留一项。

```tsx
<ToggleGroup
  aria-label="文字对齐"
  items={items}
  type="single"
  value={align}
  onValueChange={value => {
    if (value) setAlign(value);
  }}
/>
```

### 多选

`type="multiple"` 时，`value` 为数组，`onValueChange` 接收完整的新数组。数组按按下的先后排序，与 `items` 的顺序无关。

```tsx
const [formats, setFormats] = useState<string[]>(['bold']);

<ToggleGroup
  aria-label="文字格式"
  type="multiple"
  value={formats}
  items={[
    { label: '加粗', value: 'bold' },
    { label: '斜体', value: 'italic' },
    { disabled: true, label: '下划线', value: 'underline' }
  ]}
  onValueChange={setFormats}
/>;
```

### 图标

`label` 可以是任意内容。只有图标时，请给该项设置 `aria-label`。

```tsx
<ToggleGroup
  aria-label="文字对齐"
  type="single"
  items={[
    { 'aria-label': '左对齐', label: <AlignLeft className="size-4" />, value: 'left' },
    { 'aria-label': '居中', label: <AlignCenter className="size-4" />, value: 'center' }
  ]}
/>
```

### 自定义内容

`itemRender` 替换每个按钮的内容，参数为当前项。

```tsx
<ToggleGroup
  aria-label="文字格式"
  classNames={{ toggle: 'gap-2' }}
  items={items}
  type="multiple"
  itemRender={item => (
    <>
      <span>{item.label}</span>
      <kbd className="text-muted-foreground">{shortcuts[item.value]}</kbd>
    </>
  )}
/>
```

### 变体与尺寸

`variant` 和 `size` 对所有按钮生效，单项可以用自己的值覆盖。按钮尺寸与 [`Toggle`](../toggle/README_zh.md#尺寸) 相同，按钮组的 `size` 还会调整按钮间距。

```tsx
<ToggleGroup
  aria-label="文字对齐"
  items={items}
  size="sm"
  type="single"
  variant="outline"
/>
```

| 尺寸  | 间距 |
| ----- | ---- |
| `xs`  | 6px  |
| `sm`  | 7px  |
| `md`  | 8px  |
| `lg`  | 10px |
| `xl`  | 12px |
| `2xl` | 12px |

### 垂直排列

`orientation` 只决定用哪些方向键移动焦点，布局需要添加 `flex-col`。

```tsx
<ToggleGroup
  aria-label="文字对齐"
  className="flex-col"
  items={items}
  orientation="vertical"
  type="single"
/>
```

### 自行组合

子组件从 `@skyroc/web-ui/primitives` 导出。`ToggleGroupItem` 不会从 `ToggleGroupRoot` 读取 `size`，需要逐个设置。

```tsx
import { ToggleGroupItem, ToggleGroupRoot } from '@skyroc/web-ui/primitives';

<ToggleGroupRoot
  aria-label="文字格式"
  size="sm"
  type="multiple"
>
  <ToggleGroupItem
    size="sm"
    value="bold"
  >
    加粗
  </ToggleGroupItem>
  <ToggleGroupItem
    size="sm"
    value="italic"
  >
    斜体
  </ToggleGroupItem>
</ToggleGroupRoot>;
```

## API

### ToggleGroup

同时支持原生 `div` 的属性，这些属性和 `ref` 都会传给容器元素。

| 属性            | 类型                                                   | 默认值    | 说明                                                       |
| --------------- | ------------------------------------------------------ | --------- | ---------------------------------------------------------- |
| `items`         | `ToggleGroupItemData[]`                                | -         | 必填，要渲染的按钮                                         |
| `type`          | `'single' \| 'multiple'`                               | -         | 必填，可按下一个还是多个                                   |
| `value`         | `string \| string[]`                                   | -         | 按下的值（受控），`type` 为 `multiple` 时为数组            |
| `defaultValue`  | `string \| string[]`                                   | -         | 初始按下的值（非受控），`type` 为 `multiple` 时为数组      |
| `onValueChange` | `(value: string) => void \| (value: string[]) => void` | -         | 值变化时触发                                               |
| `itemRender`    | `(item: ToggleGroupItemData) => ReactNode`             | -         | 自定义按钮内容，默认显示 `label`                           |
| `disabled`      | `boolean`                                              | `false`   | 是否禁用整组                                               |
| `variant`       | `'ghost' \| 'outline'`                                 | `'ghost'` | 按钮的视觉样式                                             |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`        | `'md'`    | 按钮尺寸和间距                                             |
| `orientation`   | `'horizontal' \| 'vertical'`                           | -         | 移动焦点的方向键，不设置时四个方向键都可用                 |
| `loop`          | `boolean`                                              | `true`    | 焦点到达两端后是否循环                                     |
| `rovingFocus`   | `boolean`                                              | `true`    | 是否用方向键移动焦点，为 `false` 时每个按钮都可用 Tab 聚焦 |
| `dir`           | `'ltr' \| 'rtl'`                                       | 继承      | 阅读方向                                                   |
| `className`     | `ClassValue`                                           | -         | 容器 class，与 `classNames.groupRoot` 冲突时以此为准       |
| `classNames`    | `ToggleGroupClassNames`                                | -         | 各 slot 的 class                                           |

### ToggleGroupItemData

同时支持 `aria-label` 等原生 `button` 的属性和 `ref`。

| 字段        | 类型                                            | 默认值     | 说明                                              |
| ----------- | ----------------------------------------------- | ---------- | ------------------------------------------------- |
| `value`     | `string`                                        | -          | 必填，唯一且不能为空字符串                        |
| `label`     | `ReactNode`                                     | -          | 必填，按钮内容                                    |
| `disabled`  | `boolean`                                       | `false`    | 是否禁用                                          |
| `variant`   | `'ghost' \| 'outline'`                          | 与整组相同 | 视觉样式                                          |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | 与整组相同 | 尺寸                                              |
| `className` | `ClassValue`                                    | -          | 按钮 class，与 `classNames.toggle` 冲突时以此为准 |

### classNames 插槽

| Slot        | 对应元素 |
| ----------- | -------- |
| `groupRoot` | 容器     |
| `toggle`    | 每个按钮 |

### ToggleGroupRoot

支持 `ToggleGroup` 除 `items`、`itemRender`、`variant` 和 `classNames` 以外的所有属性，请在 `children` 中放置 `ToggleGroupItem`。

### ToggleGroupItem

属性与 `ToggleGroupItemData` 相同，但用 `children` 代替 `label`。`variant` 默认为 `'ghost'`，`size` 默认为 `'md'`。

## 无障碍

- `single` 模式下，容器的角色为 `radiogroup`，按钮为 `radio`；`multiple` 模式下，容器的角色为 `toolbar`，按钮带有 `aria-pressed`。
- 请用 `aria-label` 或 `aria-labelledby` 设置整组的名称。
- 整组只占一个 Tab 停靠点。方向键、`Home` 和 `End` 移动焦点，`Space` 或 `Enter` 切换当前按钮，移动焦点不会改变值。

## 注意事项

- 容器会撑满可用宽度并将按钮居中，添加 `justify-start` 或 `w-fit` 可以调整。
- 值不会随表单提交。
- `ConfigProvider` 没有 `ToggleGroup` 的配置，其 `size` 和 `toggle` 配置在这里也不生效。
