# Select 选择器

[English](./README.md) | 简体中文

从下拉列表中选择一个值。基于 [Radix UI Select](https://www.radix-ui.com/primitives/docs/components/select) 封装，使用 `tailwind-variants` 管理样式。

- **`Select`**：通过 `items` 渲染触发器和选项，适合大多数场景。
- **`SelectTrigger` / `SelectContent` / `SelectItem` 等**：需要完全控制结构时，自行组合各部分。

需要搜索框时，请使用 [`Combobox`](../combobox/README_zh.md)；选项较少、想直接展示在页面上时，请使用 [`Radio`](../radio/README_zh.md)。

## 使用

```tsx
import { Select } from '@skyroc/web-ui';

const Demo = () => (
  <Select
    items={[
      { label: '苹果', value: 'apple' },
      { label: '香蕉', value: 'banana' },
      { label: '橙子', value: 'orange' }
    ]}
    triggerProps={{ 'aria-label': '水果', placeholder: '请选择水果' }}
  />
);
```

触发器会撑满容器，请在父元素上设置宽度。在组件外声明 `items` 时，请标注类型 `SelectOptionData[]`，以便正确推断 `type`。

### 受控

```tsx
const [value, setValue] = useState('apple');

<Select
  items={items}
  value={value}
  onValueChange={setValue}
/>;
```

将值设为空字符串可清空选择并显示占位内容。选中 `value` 为空字符串的选项，效果相同。

### 分组与分隔线

带有 `children` 的项是分组，`{ type: 'separator' }` 是分隔线。

```tsx
<Select
  items={[
    {
      label: '水果',
      children: [
        { label: '苹果', value: 'apple' },
        { label: '香蕉', value: 'banana' }
      ]
    },
    { type: 'separator' },
    {
      label: '蔬菜',
      children: [{ label: '胡萝卜', value: 'carrot' }]
    }
  ]}
/>
```

### 弹层位置

默认情况下，列表展开时会覆盖在触发器上，并让选中项与触发器对齐。将 `position` 设为 `popper` 后，列表会显示在触发器旁边。`side`、`align` 和 `sideOffset` 仅在 `popper` 下生效。

```tsx
<Select
  contentProps={{ position: 'popper', side: 'bottom', sideOffset: 4 }}
  items={items}
/>
```

### 图标

`leading` 和 `trailing` 分别显示在文字前后，图标大小需要自行设置。选项上的这两项只在列表中显示，选中后触发器里只有 `label`。

```tsx
<Select
  indicatorIcon={<CircleCheck className="size-4" />}
  items={[
    { label: '苹果', leading: <Apple className="size-4" />, value: 'apple' },
    { label: '香蕉', leading: <Banana className="size-4" />, value: 'banana' }
  ]}
  triggerProps={{
    leading: <ShoppingBasket className="size-4" />,
    triggerIcon: <ChevronsUpDown className="size-4" />
  }}
/>
```

### 禁用

在 `Select` 上设置 `disabled` 会禁用整个选择器，在某一项上设置则只禁用该项。

```tsx
<Select
  items={[
    { label: '苹果', value: 'apple' },
    { disabled: true, label: '香蕉', value: 'banana' }
  ]}
/>
```

### 在表单中使用

在 `FormField` 中使用时，请设置 `trigger="onValueChange"`。字段标签会自动关联到触发器。

```tsx
<Form>
  <FormField
    label="水果"
    name="fruit"
    trigger="onValueChange"
  >
    <Select items={items} />
  </FormField>
</Form>
```

在原生表单中，设置 `name` 后，选中的值会随表单一起提交。

### 尺寸

| 尺寸  | 触发器高度 | 字号 | 列表最大高度（`popper`） |
| ----- | ---------- | ---- | ------------------------ |
| `xs`  | 24px       | 10px | 280px                    |
| `sm`  | 28px       | 12px | 300px                    |
| `md`  | 32px       | 14px | 320px                    |
| `lg`  | 36px       | 16px | 360px                    |
| `xl`  | 40px       | 18px | 400px                    |
| `2xl` | 48px       | 20px | 460px                    |

使用 `item-aligned` 时，列表最高可接近窗口高度。

### 自行组合

根组件和分组来自 Radix。`size` 不会通过 context 共享，需要传给每个部分。

```tsx
import { SelectContent, SelectItem, SelectLabel, SelectTrigger } from '@skyroc/web-ui';
import { Select as SelectPrimitive } from 'radix-ui';

<SelectPrimitive.Root defaultValue="apple">
  <SelectTrigger
    aria-label="水果"
    placeholder="请选择水果"
    size="lg"
  />
  <SelectContent size="lg">
    <SelectPrimitive.Group>
      <SelectLabel size="lg">水果</SelectLabel>
      <SelectItem
        size="lg"
        value="apple"
      >
        苹果
      </SelectItem>
    </SelectPrimitive.Group>
  </SelectContent>
</SelectPrimitive.Root>;
```

## API

### Select

同时支持 Radix `Select.Root` 的其他属性，例如 `form`、`autoComplete` 和 `dir`。`ref` 指向列表，而不是触发器。

| 属性            | 类型                                            | 默认值      | 说明                            |
| --------------- | ----------------------------------------------- | ----------- | ------------------------------- |
| `items`         | `SelectOptionData[]`                            | -           | 选项、分组和分隔线，必填        |
| `value`         | `string`                                        | -           | 选中的值，受控                  |
| `defaultValue`  | `string`                                        | -           | 默认选中的值，非受控            |
| `onValueChange` | `(value: string) => void`                       | -           | 选中值变化时触发                |
| `open`          | `boolean`                                       | -           | 列表是否展开，受控              |
| `defaultOpen`   | `boolean`                                       | `false`     | 列表初始是否展开                |
| `onOpenChange`  | `(open: boolean) => void`                       | -           | 列表展开或关闭时触发            |
| `disabled`      | `boolean`                                       | `false`     | 禁用整个选择器                  |
| `id`            | `string`                                        | -           | 触发器的 id，用于关联 `<label>` |
| `name`          | `string`                                        | -           | 原生表单中的字段名              |
| `required`      | `boolean`                                       | `false`     | 在原生表单中是否必填            |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | 触发器和列表的尺寸              |
| `indicatorIcon` | `ReactNode`                                     | `<Check />` | 选中项的图标                    |
| `classNames`    | `SelectClassNames`                              | -           | 各 slot 的 class                |
| `triggerProps`  | `SelectTriggerProps`                            | -           | 传给 `SelectTrigger` 的属性     |
| `contentProps`  | `Omit<SelectContentProps, 'children'>`          | -           | 传给 `SelectContent` 的属性     |

### SelectOptionData

选项同时支持 `SelectItem` 的其他属性。

| 种类   | 字段        | 类型                     | 说明                                 |
| ------ | ----------- | ------------------------ | ------------------------------------ |
| 选项   | `value`     | `string`                 | 唯一值，必填                         |
|        | `label`     | `ReactNode`              | 选项内容                             |
|        | `disabled`  | `boolean`                | 是否禁用该项                         |
|        | `leading`   | `ReactNode`              | 文字前的内容                         |
|        | `trailing`  | `ReactNode`              | 文字后的内容                         |
|        | `textValue` | `string`                 | 键入查找时匹配的文字，默认取 `label` |
| 分组   | `children`  | `SelectOptionItemData[]` | 分组中的选项，必填                   |
|        | `label`     | `ReactNode`              | 分组标题                             |
| 分隔线 | `type`      | `'separator'`            | 必填                                 |

### SelectTrigger

同时支持原生 `button` 的属性。

| 属性          | 类型                                                                    | 默认值            | 说明                                                |
| ------------- | ----------------------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| `placeholder` | `ReactNode`                                                             | -                 | 未选中时显示的内容                                  |
| `leading`     | `ReactNode`                                                             | -                 | 选中值前的内容                                      |
| `trailing`    | `ReactNode`                                                             | -                 | 选中值后的内容                                      |
| `triggerIcon` | `ReactNode`                                                             | `<ChevronDown />` | 箭头图标                                            |
| `children`    | `ReactNode`                                                             | -                 | 自定义选中值的显示                                  |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                         | `'md'`            | 尺寸，优先于 `Select` 的 `size`                     |
| `className`   | `ClassValue`                                                            | -                 | 触发器 class，同时设置时会取代 `classNames.trigger` |
| `classNames`  | `Pick<SelectClassNames, 'selectedValue' \| 'trigger' \| 'triggerIcon'>` | -                 | 各 slot 的 class                                    |

### SelectContent

同时支持 Radix `Select.Content` 的其他属性。

| 属性               | 类型                                                                                        | 默认值            | 说明                                              |
| ------------------ | ------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------- |
| `position`         | `'item-aligned' \| 'popper'`                                                                | `'item-aligned'`  | 选中项与触发器对齐，或显示在触发器旁边            |
| `side`             | `'top' \| 'right' \| 'bottom' \| 'left'`                                                    | `'bottom'`        | 显示在触发器的哪一侧，仅 `popper`                 |
| `align`            | `'start' \| 'center' \| 'end'`                                                              | `'start'`         | 与触发器的对齐方式，仅 `popper`                   |
| `sideOffset`       | `number`                                                                                    | `0`               | 与触发器的距离，仅 `popper`                       |
| `scrollUpButton`   | `ReactNode`                                                                                 | `<ChevronUp />`   | 向上滚动按钮，必须是单个 React 元素               |
| `scrollDownButton` | `ReactNode`                                                                                 | `<ChevronDown />` | 向下滚动按钮，必须是单个 React 元素               |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                             | `'md'`            | 尺寸，优先于 `Select` 的 `size`，但不影响选项     |
| `className`        | `ClassValue`                                                                                | -                 | 列表 class，同时设置时会取代 `classNames.content` |
| `classNames`       | `Pick<SelectClassNames, 'content' \| 'scrollDownButton' \| 'scrollUpButton' \| 'viewport'>` | -                 | 各 slot 的 class                                  |

### 子组件

| 子组件            | 说明                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| `SelectItem`      | 选项，支持 `leading`、`trailing`、`indicatorIcon`、`size`、`className`、`classNames` 和 Radix `Select.Item` 的属性 |
| `SelectLabel`     | 分组标题，必须放在 Radix `Select.Group` 中                                                                         |
| `SelectSeparator` | 分隔线                                                                                                             |
| `SelectOption`    | 根据一条 `SelectOptionData` 渲染选项、分组或分隔线，通过 `item` 传入                                               |

### classNames 插槽

| Slot               | 对应元素           |
| ------------------ | ------------------ |
| `trigger`          | 打开列表的按钮     |
| `selectedValue`    | 触发器中的选中值   |
| `triggerIcon`      | 触发器中的箭头图标 |
| `content`          | 列表容器           |
| `viewport`         | 列表的滚动区域     |
| `scrollUpButton`   | 向上滚动按钮       |
| `scrollDownButton` | 向下滚动按钮       |
| `group`            | 分组容器           |
| `groupLabel`       | 分组标题           |
| `item`             | 选项               |
| `itemText`         | 选项文字           |
| `itemIndicator`    | 选中项的图标       |
| `separator`        | 分隔线             |

## 无障碍

- 触发器的角色是 `combobox`，其中的文字不会作为无障碍名称。请在 `triggerProps` 中设置 `aria-label`，或在 `Select` 上设置 `id` 并用 `<label>` 关联。
- 在触发器上按 `Enter`、`Space` 或方向键打开列表，方向键移动，`Enter` 或 `Space` 选中，`Esc` 关闭。直接键入文字可跳到匹配的选项。

## 注意事项

- 只支持单选，所有分组中的选项值不能重复。
- 分组上的 `className` 作用于分组标题，会取代 `classNames.groupLabel`。
- 列表通过 Portal 渲染到 `body` 下，不会被父元素的 `overflow: hidden` 裁剪。
- 可通过 `ConfigProvider` 的 `select` 统一设置所有选择器的 `classNames` 和 `size`。
