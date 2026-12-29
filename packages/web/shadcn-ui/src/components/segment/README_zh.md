# Segment 分段控制器

[English](./README.md) | 简体中文

在一排选项中选择一个，适合切换视图、时间范围或筛选条件。基于 [Radix UI Tabs](https://www.radix-ui.com/primitives/docs/components/tabs) 封装，与 [`Tabs`](../tabs) 共用样式。

`Segment` 不渲染选项对应的内容。需要切换内容面板时，请使用 [`Tabs`](../tabs)；作为表单项时，请使用 [`Radio`](../radio/README_zh.md)；选项较多时，请使用 [`Select`](../select)。

## 使用

```tsx
import { Segment } from '@skyroc/web-ui';
import { useState } from 'react';

const items = [
  { label: '日', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' }
];

const Demo = () => {
  const [range, setRange] = useState('day');

  return (
    <Segment
      items={items}
      listProps={{ 'aria-label': '时间范围' }}
      value={range}
      onValueChange={setRange}
    />
  );
};
```

### 非受控

不需要自己管理状态时，用 `defaultValue` 设置默认选中项。

```tsx
<Segment
  defaultValue="day"
  items={items}
/>
```

### 图标

`label` 可以是任意内容。只有图标的选项，请为屏幕阅读器补充文字。

```tsx
<Segment
  value={view}
  items={[
    {
      label: (
        <>
          <List className="size-4" />
          <span className="sr-only">列表</span>
        </>
      ),
      value: 'list'
    },
    {
      label: (
        <>
          <LayoutGrid className="size-4" />
          <span className="sr-only">网格</span>
        </>
      ),
      value: 'grid'
    }
  ]}
  onValueChange={setView}
/>
```

### 样式类型

`pill` 用凸起的背景标出选中项，`line` 用线条标出，并将文字加粗、变为主题色。

```tsx
<Segment
  items={items}
  type="line"
  value={range}
  onValueChange={setRange}
/>
```

### 形状

```tsx
<Segment
  items={items}
  shape="rounded"
  value={range}
  onValueChange={setRange}
/>
```

### 撑满宽度

默认宽度由选项决定，设置 `fill="full"` 后会撑满容器。

```tsx
<Segment
  fill="full"
  items={items}
  value={range}
  onValueChange={setRange}
/>
```

### 纵向排列

```tsx
<Segment
  items={items}
  orientation="vertical"
  value={range}
  onValueChange={setRange}
/>
```

### 禁用

在 `Segment` 上设置 `disabled` 会禁用全部选项，在某一项上设置则只禁用该项。

```tsx
<Segment
  value={range}
  items={[
    { label: '日', value: 'day' },
    { disabled: true, label: '周', value: 'week' }
  ]}
  onValueChange={setRange}
/>
```

### 尺寸

`size` 调整字号和间距。

| 尺寸  | 字号 |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 20px |

### 自定义样式

`className` 作用于根元素，其他部分请使用 `classNames`。

```tsx
<Segment
  classNames={{
    indicator: 'bg-primary',
    trigger: 'data-[state=active]:text-primary-foreground'
  }}
  items={items}
  value={range}
  onValueChange={setRange}
/>
```

## API

### Segment

同时支持 Radix `Tabs.Root` 的其他属性和原生 `div` 的属性，这些属性和 `ref` 都会传给根元素。

| 属性              | 类型                                            | 默认值         | 说明                                                   |
| ----------------- | ----------------------------------------------- | -------------- | ------------------------------------------------------ |
| `items`           | `SegmentOptionData[]`                           | -              | 选项数据，必填                                         |
| `value`           | `string`                                        | -              | 选中的值，受控                                         |
| `defaultValue`    | `string`                                        | -              | 默认选中的值，非受控                                   |
| `onValueChange`   | `(value: string) => void`                       | -              | 选中值变化时触发                                       |
| `disabled`        | `boolean`                                       | `false`        | 禁用全部选项                                           |
| `type`            | `'pill' \| 'line'`                              | `'pill'`       | 选中项的样式                                           |
| `shape`           | `'square' \| 'rounded'`                         | `'square'`     | 轨道和指示器的圆角                                     |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`         | 字号和间距                                             |
| `fill`            | `'auto' \| 'full'`                              | `'auto'`       | 宽度由选项决定，或撑满容器                             |
| `orientation`     | `'horizontal' \| 'vertical'`                    | `'horizontal'` | 排列方向                                               |
| `enableIndicator` | `boolean`                                       | `true`         | 是否显示滑动到选中项的指示器                           |
| `activationMode`  | `'automatic' \| 'manual'`                       | `'automatic'`  | 按方向键时直接选中，或需要按 `Enter` 或 `Space` 才选中 |
| `loop`            | `boolean`                                       | `true`         | 按方向键时是否首尾循环                                 |
| `dir`             | `'ltr' \| 'rtl'`                                | `'ltr'`        | 阅读方向                                               |
| `className`       | `ClassValue`                                    | -              | 根元素 class，与 `classNames.root` 合并                |
| `classNames`      | `TabsUi`                                        | -              | 各 slot 的 class                                       |
| `listProps`       | `TabsListProps`                                 | -              | 传给轨道的属性                                         |
| `triggerProps`    | `Partial<TabsTriggerProps>`                     | -              | 传给每个选项的属性                                     |

### SegmentOptionData

| 字段       | 类型        | 说明               |
| ---------- | ----------- | ------------------ |
| `value`    | `string`    | 选项的唯一值       |
| `label`    | `ReactNode` | 选项内容           |
| `disabled` | `boolean`   | 是否禁用该项，可选 |

### classNames 插槽

| Slot            | 对应元素                             |
| --------------- | ------------------------------------ |
| `root`          | 外层容器                             |
| `list`          | 放置选项的轨道                       |
| `trigger`       | 每个选项                             |
| `indicatorRoot` | 移动到选中项的容器，尺寸与选中项一致 |
| `indicator`     | `indicatorRoot` 内可见的背景或线条   |

`TabsUi` 中还有 `content`，在这里不起作用。

## 无障碍

- 选项会作为标签页播报，请用 `listProps={{ 'aria-label': '...' }}` 为整组设置名称。
- 方向键会移动并直接选中选项。如果切换较慢，例如需要加载数据，请设置 `activationMode="manual"`。

## 注意事项

- `listProps` 和 `triggerProps` 中的 `className` 会取代对应的 `classNames`，而不是合并。
- `triggerProps` 中的 `disabled` 会覆盖 `Segment` 和每一项上的 `disabled`。
- 可通过 `ConfigProvider` 的 `segment` 统一设置所有分段控制器的 `classNames`、`enableIndicator`、`orientation` 和 `size`。
