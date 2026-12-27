# Combobox 组合选择器

[English](./README.md) | 简体中文

带搜索框的下拉选择器：点击触发器打开列表，输入文字即可过滤选项。基于 [Radix UI Popover](https://www.radix-ui.com/primitives/docs/components/popover) 和 [cmdk](https://github.com/pacocoursey/cmdk) 封装，使用 `tailwind-variants` 管理样式。

选项较少、不需要搜索时，请使用 [`Select`](../select)；需要执行命令而不是选择值时，请使用 [`Command`](../command)。

## 使用

```tsx
import { Combobox } from '@skyroc/web-ui';

const frameworks = [
  { label: 'Next.js', value: 'next' },
  { label: 'Remix', value: 'remix' },
  { label: 'Astro', value: 'astro' }
];

const Demo = () => (
  <Combobox
    aria-label="框架"
    className="max-w-60"
    items={frameworks}
    placeholder="选择框架..."
    searchPlaceholder="搜索框架..."
  />
);
```

选中选项后列表会关闭，再次选择当前选项会清空选择。

### 受控

空字符串表示未选中，清空选择时 `onValueChange` 也会收到空字符串。

```tsx
const [value, setValue] = useState('next');

<Combobox
  items={frameworks}
  value={value}
  onValueChange={setValue}
/>;
```

列表的打开状态可通过 `open` 和 `onOpenChange` 控制。

### 分组与禁用选项

带 `children` 的条目会渲染为分组，`label` 为分组标题。

```tsx
<Combobox
  items={[
    {
      label: '亚洲',
      children: [
        { label: '上海', value: 'asia/shanghai' },
        { label: '东京', value: 'asia/tokyo' }
      ]
    },
    {
      label: '欧洲',
      children: [
        { label: '伦敦', value: 'europe/london' },
        { disabled: true, label: '巴黎', value: 'europe/paris' }
      ]
    }
  ]}
/>
```

### 搜索关键词

搜索会匹配选项的 `value`、字符串形式的 `label` 以及 `keywords`。需要支持别名，或 `label` 是元素时，可用 `keywords` 补充。分组标题不参与搜索。

```tsx
<Combobox
  empty="没有匹配的时区"
  items={[
    { keywords: ['日本', 'japan'], label: '东京', value: 'asia/tokyo' },
    { keywords: ['英国', 'uk'], label: '伦敦', value: 'europe/london' }
  ]}
/>
```

### 图标

`leading` 显示在列表中选项文字之前。触发器只显示选中项的 `label`。

```tsx
<Combobox
  items={[
    { label: '待办', leading: <CircleDashed />, value: 'todo' },
    { label: '已完成', leading: <CircleCheck />, value: 'done' }
  ]}
/>
```

### 尺寸

`size` 同时作用于触发器、搜索框和选项。

| 尺寸  | 触发器高度 | 字号 |
| ----- | ---------- | ---- |
| `xs`  | 24px       | 10px |
| `sm`  | 28px       | 12px |
| `md`  | 32px       | 14px |
| `lg`  | 36px       | 16px |
| `xl`  | 40px       | 18px |
| `2xl` | 48px       | 20px |

### 自定义样式

`className` 作用于触发器，其他部分使用 `classNames`，浮层的对齐方式等属性通过 `contentProps` 传入。浮层默认与触发器等宽。

```tsx
<Combobox
  classNames={{ list: 'max-h-48' }}
  contentProps={{ align: 'end', className: 'w-80' }}
  items={frameworks}
/>
```

## API

### Combobox

`disabled`、`id` 等其他原生 `button` 属性会传给触发器。

| 属性                | 类型                                            | 默认值          | 说明                                         |
| ------------------- | ----------------------------------------------- | --------------- | -------------------------------------------- |
| `items`             | `ComboboxItemData[]`                            | -               | 可选的选项与分组（必填）                     |
| `value`             | `string`                                        | -               | 选中的值（受控）                             |
| `defaultValue`      | `string`                                        | -               | 初始选中的值（非受控）                       |
| `onValueChange`     | `(value: string) => void`                       | -               | 选中的值变化时触发，清空时为 `''`            |
| `open`              | `boolean`                                       | -               | 列表是否打开（受控）                         |
| `defaultOpen`       | `boolean`                                       | `false`         | 列表初始是否打开（非受控）                   |
| `onOpenChange`      | `(open: boolean) => void`                       | -               | 列表打开或关闭时触发                         |
| `placeholder`       | `ReactNode`                                     | `'Select...'`   | 未选中时触发器显示的内容                     |
| `searchPlaceholder` | `string`                                        | `'Search...'`   | 搜索框的占位文字                             |
| `empty`             | `ReactNode`                                     | `'No results.'` | 没有匹配选项时显示的内容                     |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`          | 触发器、搜索框和选项的尺寸                   |
| `contentProps`      | `Omit<PopoverContentProps, 'children'>`         | -               | 传给浮层内容的属性                           |
| `className`         | `ClassValue`                                    | -               | 触发器 class，合并在 `classNames.trigger` 后 |
| `classNames`        | `ComboboxClassNames`                            | -               | 各插槽的 class                               |

### ComboboxOptionData

| 字段       | 类型        | 说明                             |
| ---------- | ----------- | -------------------------------- |
| `label`    | `ReactNode` | 列表和触发器中显示的内容（必填） |
| `value`    | `string`    | 选项的值，唯一且不能为空（必填） |
| `disabled` | `boolean`   | 禁止选择该选项                   |
| `keywords` | `string[]`  | 额外的搜索关键词                 |
| `leading`  | `ReactNode` | 显示在文字之前的图标或元素       |

### ComboboxGroupData

| 字段       | 类型                   | 说明                 |
| ---------- | ---------------------- | -------------------- |
| `children` | `ComboboxOptionData[]` | 分组内的选项（必填） |
| `label`    | `ReactNode`            | 分组标题             |

### classNames 插槽

| Slot            | 对应元素           |
| --------------- | ------------------ |
| `trigger`       | 打开列表的按钮     |
| `value`         | 触发器中的文字     |
| `triggerIcon`   | 触发器的箭头图标   |
| `content`       | 浮层容器           |
| `inputWrapper`  | 搜索框外层容器     |
| `inputIcon`     | 搜索图标           |
| `input`         | 搜索框             |
| `list`          | 可滚动的选项列表   |
| `empty`         | 无匹配时显示的内容 |
| `group`         | 分组容器           |
| `groupLabel`    | 分组标题           |
| `item`          | 选项               |
| `itemIndicator` | 选项的勾选图标     |

## 无障碍

- 触发器的角色是 `combobox`，其中的文字不会作为无障碍名称。请设置 `aria-label`，或通过 `id` 关联 `<label>`。
- 在触发器上按 `Enter` 或 `Space` 打开列表，用方向键移动，按 `Enter` 选中，按 `Esc` 关闭。

## 注意事项

- 所有分组中的选项 `value` 都不能重复。
- 仅支持单选。
- 组件不渲染原生表单控件，原生表单提交时不包含选中的值，请通过 `onValueChange` 获取。
- 列表通过 Portal 渲染到 `body` 下，不会被设置了 `overflow: hidden` 的父元素裁剪。
- 可通过 `ConfigProvider` 的 `combobox` 统一设置所有组合选择器的 `className`、`classNames`、`empty`、`placeholder`、`searchPlaceholder` 和 `size`。
