# Checkbox 复选框

[English](./README.md) | 简体中文

用于选择一个或多个选项，或开关单个选项。基于 [Radix UI Checkbox](https://www.radix-ui.com/primitives/docs/components/checkbox) 封装，使用 `tailwind-variants` 管理样式。

- **`Checkbox`**：单个复选框，可带标签。
- **`CheckboxGroup`**：通过 `items` 渲染多个复选框，并管理选中的值。
- **`CheckboxCard` / `CheckboxGroupCard`**：以上两者的卡片版本，可显示图标和描述。
- **`CheckboxRoot` / `CheckboxControl` / `CheckboxIndicator`**：需要完全控制结构时，自行组合各部分。

## 使用

```tsx
import type { CheckedState } from '@skyroc/web-ui';
import { Checkbox } from '@skyroc/web-ui';
import { useState } from 'react';

const Demo = () => {
  const [checked, setChecked] = useState<CheckedState>(false);

  return (
    <Checkbox
      checked={checked}
      onCheckedChange={setChecked}
    >
      同意服务条款
    </Checkbox>
  );
};
```

`children` 会渲染为与复选框关联的标签，不传时请设置 `aria-label`。不需要控制状态时，可使用 `defaultChecked`。

### 复选框组

`value` 为选中值的数组，`onValueChange` 会收到完整的新数组。每个选项还支持 `Checkbox` 的属性，优先级高于组上的设置。

```tsx
const [value, setValue] = useState(['read']);

<CheckboxGroup
  orientation="vertical"
  value={value}
  items={[
    { label: '读取', value: 'read' },
    { label: '写入', value: 'write' },
    { disabled: true, label: '删除', value: 'delete' }
  ]}
  onValueChange={setValue}
/>;
```

### 全选

仅选中部分选项时，将 `checked` 设为 `'indeterminate'`。点击半选状态的复选框会变为选中。

```tsx
const allChecked = value.length === items.length;

<Checkbox
  checked={allChecked || (value.length > 0 && 'indeterminate')}
  onCheckedChange={checked => setValue(checked === true ? items.map(item => item.value) : [])}
>
  全选
</Checkbox>

<CheckboxGroup
  items={items}
  value={value}
  onValueChange={setValue}
/>
```

### 卡片

点击卡片任意位置均可切换。`checkboxPosition` 控制复选框位于内容之前还是之后。

```tsx
<CheckboxCard
  defaultChecked
  description="每周接收一次汇总。"
  icon={<Mail />}
  label="邮件"
/>

<CheckboxGroupCard
  defaultValue={['email']}
  items={[
    { description: '每周汇总', icon: <Mail />, label: '邮件', value: 'email' },
    { description: '仅紧急通知', icon: <Phone />, label: '短信', value: 'sms' }
  ]}
/>
```

### 尺寸

| 尺寸  | 复选框 | 标签字号 |
| ----- | ------ | -------- |
| `xs`  | 12px   | 10px     |
| `sm`  | 14px   | 12px     |
| `md`  | 16px   | 14px     |
| `lg`  | 18px   | 16px     |
| `xl`  | 20px   | 18px     |
| `2xl` | 24px   | 20px     |

在卡片中，`size` 只影响复选框，文字和内边距不变。

### 组合使用

`size` 不通过 context 共享，需要分别传给各部分。标签通过 `id` 和 `htmlFor` 关联。

```tsx
<CheckboxRoot size="lg">
  <CheckboxControl
    defaultChecked
    color="success"
    id="newsletter"
    size="lg"
  >
    <CheckboxIndicator>
      <Check className="size-full" />
    </CheckboxIndicator>
  </CheckboxControl>
  <Label
    htmlFor="newsletter"
    size="lg"
  >
    订阅
  </Label>
</CheckboxRoot>
```

## API

### Checkbox

同时支持 Radix `Checkbox.Root` 的其他属性，如 `name`、`value`、`required`。这些属性会传给复选框按钮，`ref` 则指向根元素。

| 属性                  | 类型                                                                                                    | 默认值      | 说明                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------- |
| `checked`             | `boolean \| 'indeterminate'`                                                                            | -           | 选中状态（受控）                                      |
| `defaultChecked`      | `boolean \| 'indeterminate'`                                                                            | `false`     | 初始选中状态（非受控）                                |
| `onCheckedChange`     | `(checked: boolean \| 'indeterminate') => void`                                                         | -           | 选中状态变化时触发                                    |
| `children`            | `ReactNode`                                                                                             | -           | 标签                                                  |
| `color`               | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | 主题颜色                                              |
| `size`                | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | 复选框、标签与间距的大小                              |
| `shape`               | `'square' \| 'rounded'`                                                                                 | `'square'`  | 复选框形状                                            |
| `disabled`            | `boolean`                                                                                               | `false`     | 禁用复选框                                            |
| `checkedIcon`         | `ReactNode`                                                                                             | `<Check />` | 选中状态的图标                                        |
| `indeterminateIcon`   | `ReactNode`                                                                                             | `<Minus />` | 半选状态的图标                                        |
| `forceMountIndicator` | `true`                                                                                                  | -           | 始终挂载指示器，用于自定义动画                        |
| `className`           | `ClassValue`                                                                                            | -           | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`          | `CheckboxUi`                                                                                            | -           | 各 slot 的 class                                      |
| `rootProps`           | `CheckboxRootProps`                                                                                     | -           | 传给 `CheckboxRoot` 的属性                            |
| `indicatorProps`      | `CheckboxIndicatorProps`                                                                                | -           | 传给 `CheckboxIndicator` 的属性                       |

### CheckboxGroup

| 属性                | 类型                                                                                                    | 默认值         | 说明                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------- |
| `items`             | `CheckboxItemProps[]`                                                                                   | -              | 选项，`label` 和 `value` 必填                              |
| `value`             | `string[]`                                                                                              | -              | 选中的值（受控）                                           |
| `defaultValue`      | `string[]`                                                                                              | `[]`           | 初始选中的值（非受控）                                     |
| `onValueChange`     | `(value: string[]) => void`                                                                             | -              | 选中的值变化时触发                                         |
| `orientation`       | `'horizontal' \| 'vertical'`                                                                            | `'horizontal'` | 排列方向                                                   |
| `disabled`          | `boolean`                                                                                               | `false`        | 禁用所有选项                                               |
| `color`             | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`    | 主题颜色                                                   |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`         | 选项大小与选项间距                                         |
| `checkedIcon`       | `ReactNode`                                                                                             | `<Check />`    | 选中状态的图标                                             |
| `indeterminateIcon` | `ReactNode`                                                                                             | `<Minus />`    | 半选状态的图标                                             |
| `className`         | `ClassValue`                                                                                            | -              | 根元素 class，与 `classNames.groupRoot` 同时设置时取代后者 |
| `classNames`        | `CheckboxUi`                                                                                            | -              | 各 slot 的 class                                           |

### CheckboxCard

同时支持 Radix `Checkbox.Root` 的其他属性，`ref` 指向卡片元素。

| 属性                  | 类型                                                                                                    | 默认值      | 说明                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------- |
| `checked`             | `boolean \| 'indeterminate'`                                                                            | -           | 选中状态（受控）                                      |
| `defaultChecked`      | `boolean \| 'indeterminate'`                                                                            | `false`     | 初始选中状态（非受控）                                |
| `onCheckedChange`     | `(checked: boolean \| 'indeterminate') => void`                                                         | -           | 选中状态变化时触发                                    |
| `label`               | `ReactNode`                                                                                             | -           | 卡片标题                                              |
| `description`         | `ReactNode`                                                                                             | -           | 标题下方的描述                                        |
| `icon`                | `ReactNode`                                                                                             | -           | 标题前的图标，必须是单个 React 元素                   |
| `checkboxPosition`    | `'left' \| 'right'`                                                                                     | `'left'`    | 复选框的位置                                          |
| `color`               | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | 主题颜色                                              |
| `size`                | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | 复选框大小                                            |
| `shape`               | `'square' \| 'rounded'`                                                                                 | `'square'`  | 复选框形状                                            |
| `disabled`            | `boolean`                                                                                               | `false`     | 禁用复选框                                            |
| `checkedIcon`         | `ReactNode`                                                                                             | `<Check />` | 选中状态的图标                                        |
| `indeterminateIcon`   | `ReactNode`                                                                                             | `<Minus />` | 半选状态的图标                                        |
| `forceMountIndicator` | `true`                                                                                                  | -           | 始终挂载指示器，用于自定义动画                        |
| `className`           | `ClassValue`                                                                                            | -           | 根元素 class，与 `classNames.card` 同时设置时取代后者 |
| `classNames`          | `CheckboxUi`                                                                                            | -           | 各 slot 的 class                                      |

### CheckboxGroupCard

支持 `CheckboxGroup` 的所有属性，选项还支持 `icon` 和 `description`。

| 属性               | 类型                    | 默认值      | 说明         |
| ------------------ | ----------------------- | ----------- | ------------ |
| `checkboxPosition` | `'left' \| 'right'`     | `'right'`   | 复选框的位置 |
| `shape`            | `'square' \| 'rounded'` | `'rounded'` | 复选框形状   |

### 子组件

| 子组件              | 说明                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------- |
| `CheckboxRoot`      | 容器，支持 `size`、`className` 和原生 `div` 属性                                       |
| `CheckboxControl`   | 复选框按钮，支持 `color`、`size`、`shape`、`className` 和 Radix `Checkbox.Root` 的属性 |
| `CheckboxIndicator` | 图标容器，仅在选中或半选时挂载，支持 `className` 和 Radix `Checkbox.Indicator` 的属性  |

### classNames 插槽

| Slot              | 对应元素          |
| ----------------- | ----------------- |
| `root`            | `Checkbox` 的容器 |
| `control`         | 复选框按钮        |
| `indicator`       | 图标容器          |
| `label`           | `Checkbox` 的标签 |
| `groupRoot`       | 复选框组的容器    |
| `card`            | 卡片              |
| `cardContent`     | 卡片内容          |
| `cardLabel`       | 卡片标题          |
| `cardDescription` | 卡片描述          |

## 注意事项

- 选中的值按选中的先后顺序排列，而不是 `items` 中的顺序。
- 复选框组带有 `role="group"`，但不支持 `aria-label`。如需命名，请将其放在带有 `legend` 的 `fieldset` 中。
- 设置 `forceMountIndicator` 后，未选中时图标仍会显示。可通过 `classNames.indicator` 隐藏，如 `data-[state=unchecked]:opacity-0`。
- `ConfigProvider` 中的 `checkbox` 默认配置仅对 `Checkbox` 生效，对复选框组和卡片无效。
- 如需立即开关某项设置，请使用 [`Switch`](../switch)。
