# Radio 单选框

[English](./README.md) | 简体中文

用于从一组选项中选择一个。基于 [Radix UI Radio Group](https://www.radix-ui.com/primitives/docs/components/radio-group) 封装，使用 `tailwind-variants` 管理样式。

- **`RadioGroup`**：通过 `items` 渲染单选框，并管理选中的值，适合大多数场景。
- **`RadioCardGroup`**：`RadioGroup` 的卡片版本，可显示图标和描述。
- **`Radio` / `RadioCard`**：单个单选框或卡片，用于在 `RadioGroupRoot` 中自定义布局。
- **`RadioRoot` / `RadioGroupItem` / `RadioIndicator`**：需要完全控制结构时，自行组合各部分。

需要多选时，请使用 [`Checkbox`](../checkbox)；需要紧凑地切换视图时，请使用 [`Segment`](../segment)；选项较多时，请使用 [`Select`](../select)。

## 使用

```tsx
import { RadioGroup } from '@skyroc/web-ui';

const Demo = () => (
  <RadioGroup
    aria-label="水果"
    defaultValue="apple"
    items={[
      { label: '苹果', value: 'apple' },
      { label: '橙子', value: 'orange' },
      { label: '香蕉', value: 'banana' }
    ]}
  />
);
```

### 受控

```tsx
const [value, setValue] = useState('apple');

<RadioGroup
  aria-label="水果"
  items={items}
  value={value}
  onValueChange={setValue}
/>;
```

初始不选中任何选项时，请使用空字符串。

### 垂直排列

```tsx
<RadioGroup
  aria-label="水果"
  items={items}
  orientation="vertical"
/>
```

### 禁用

在组上设置 `disabled` 会禁用所有选项，在选项上设置则只禁用该项。

```tsx
<RadioGroup
  aria-label="水果"
  items={[
    { label: '苹果', value: 'apple' },
    { disabled: true, label: '橙子', value: 'orange' }
  ]}
/>
```

### 颜色与变体

使用 `outline` 时，选中的单选框会以主题颜色填充。

```tsx
<RadioGroup
  aria-label="水果"
  color="success"
  items={items}
  variant="outline"
/>
```

### 卡片

点击卡片任意位置均可选中。`radioPosition` 控制单选框位于内容之前还是之后。

```tsx
<RadioCardGroup
  aria-label="通知方式"
  defaultValue="email"
  items={[
    { description: '每周汇总', icon: <Mail />, label: '邮件', value: 'email' },
    { description: '仅紧急通知', icon: <Phone />, label: '短信', value: 'sms' }
  ]}
/>
```

使用 `renderItem` 替换卡片内容，单选框本身仍会渲染。

```tsx
<RadioCardGroup
  aria-label="套餐"
  items={items}
  renderItem={(item, { checked }) => <span className={checked ? 'text-primary' : undefined}>{item.label}</span>}
/>
```

### 在表单中使用

放在 `FormField` 中时，需设置 `trigger="onValueChange"`。字段标签不会与单选框组关联，因此还需设置 `aria-label`。

```tsx
<Form>
  <FormField
    label="水果"
    name="fruit"
    trigger="onValueChange"
  >
    <RadioGroup
      aria-label="水果"
      items={items}
    />
  </FormField>
</Form>
```

### 尺寸

| 尺寸  | 单选框 | 标签字号 |
| ----- | ------ | -------- |
| `xs`  | 12px   | 10px     |
| `sm`  | 14px   | 12px     |
| `md`  | 16px   | 14px     |
| `lg`  | 18px   | 16px     |
| `xl`  | 20px   | 18px     |
| `2xl` | 24px   | 20px     |

在卡片中，`size` 还会影响内边距、间距和描述字号，标题字号与上表的标签一致。

### 自定义布局

将 `Radio` 和 `RadioCard` 放在 `RadioGroupRoot` 中，由它管理选中的值。它本身不带样式。

```tsx
import { Radio, RadioGroupRoot } from '@skyroc/web-ui';

<RadioGroupRoot
  aria-label="密度"
  className="grid grid-cols-2 gap-4"
  defaultValue="compact"
>
  <Radio
    label="紧凑"
    value="compact"
  />
  <Radio
    label="宽松"
    value="comfortable"
  />
</RadioGroupRoot>;
```

### 组合使用

`color`、`size` 和 `variant` 不通过 context 共享，需要分别传给各部分。标签通过 `id` 和 `htmlFor` 关联。

```tsx
<RadioGroupRoot
  aria-label="密度"
  defaultValue="compact"
>
  <RadioRoot size="lg">
    <RadioGroupItem
      color="success"
      id="compact"
      size="lg"
      value="compact"
    >
      <RadioIndicator color="success" />
    </RadioGroupItem>
    <Label
      htmlFor="compact"
      size="lg"
    >
      紧凑
    </Label>
  </RadioRoot>
</RadioGroupRoot>
```

## API

### RadioGroup

同时支持 Radix `RadioGroup.Root` 的其他属性，如 `name`、`required` 和 `loop`。

| 属性            | 类型                                                                                                    | 默认值         | 说明                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------- |
| `items`         | `RadioGroupProps['items']`                                                                              | -              | 选项，支持 `Radio` 的属性，`classNames`、`color`、`size` 和 `variant` 除外 |
| `value`         | `string`                                                                                                | -              | 选中的值（受控）                                                           |
| `defaultValue`  | `string`                                                                                                | -              | 初始选中的值（非受控）                                                     |
| `onValueChange` | `(value: string) => void`                                                                               | -              | 选中的值变化时触发                                                         |
| `orientation`   | `'horizontal' \| 'vertical'`                                                                            | `'horizontal'` | 排列方向                                                                   |
| `disabled`      | `boolean`                                                                                               | `false`        | 禁用所有选项                                                               |
| `color`         | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`    | 主题颜色                                                                   |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`         | 选项大小与选项间距                                                         |
| `variant`       | `'dot' \| 'outline'`                                                                                    | `'dot'`        | 选中时的样式                                                               |
| `className`     | `ClassValue`                                                                                            | -              | 组容器 class，与 `classNames.group` 同时设置时取代后者                     |
| `classNames`    | `RadioClassNames`                                                                                       | -              | 各 slot 的 class                                                           |

### RadioCardGroup

支持 `RadioGroup` 的所有属性以及下列属性。选项还支持 `icon` 和 `description`，但不支持 `rootProps`、`itemProps` 和 `indicatorProps`。

| 属性            | 类型                                                                   | 默认值    | 说明                                                 |
| --------------- | ---------------------------------------------------------------------- | --------- | ---------------------------------------------------- |
| `radioPosition` | `'left' \| 'right'`                                                    | `'right'` | 单选框的位置                                         |
| `renderItem`    | `(item: RadioCardGroupItem, state: RadioCardRenderState) => ReactNode` | -         | 自定义卡片内容，`state` 包含 `checked` 和 `disabled` |

### Radio

同时支持 Radix `RadioGroup.Item` 的其他属性，这些属性会传给单选框按钮。

| 属性             | 类型                                                                                                    | 默认值      | 说明                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------- |
| `value`          | `string`                                                                                                | -           | 选项的值，必填                                        |
| `label`          | `ReactNode`                                                                                             | -           | 与单选框关联的标签                                    |
| `disabled`       | `boolean`                                                                                               | `false`     | 禁用单选框                                            |
| `color`          | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | 主题颜色                                              |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | 单选框、标签与间距的大小                              |
| `variant`        | `'dot' \| 'outline'`                                                                                    | `'dot'`     | 选中时的样式                                          |
| `className`      | `ClassValue`                                                                                            | -           | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`     | `Pick<RadioClassNames, 'control' \| 'indicator' \| 'label' \| 'root'>`                                  | -           | 各 slot 的 class                                      |
| `rootProps`      | `RadioRootProps`                                                                                        | -           | 传给 `RadioRoot` 的属性                               |
| `itemProps`      | `RadioGroupItemProps`                                                                                   | -           | 传给 `RadioGroupItem` 的属性                          |
| `indicatorProps` | `RadioIndicatorProps`                                                                                   | -           | 传给 `RadioIndicator` 的属性                          |

### RadioCard

同时支持 Radix `RadioGroup.Item` 的其他属性，`ref` 指向单选框按钮。

| 属性            | 类型                                                                                                    | 默认值      | 说明                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------- |
| `value`         | `string`                                                                                                | -           | 选项的值，必填                                                    |
| `checked`       | `boolean`                                                                                               | -           | 设置卡片的 `data-state`，不会选中单选框。默认边框跟随单选框的状态 |
| `label`         | `ReactNode`                                                                                             | -           | 卡片标题                                                          |
| `description`   | `ReactNode`                                                                                             | -           | 标题下方的描述                                                    |
| `icon`          | `ReactNode`                                                                                             | -           | 标题前的图标，必须是单个 React 元素                               |
| `children`      | `ReactNode`                                                                                             | -           | 自定义内容，取代图标、标题和描述                                  |
| `radioPosition` | `'left' \| 'right'`                                                                                     | `'right'`   | 单选框的位置                                                      |
| `disabled`      | `boolean`                                                                                               | `false`     | 禁用卡片                                                          |
| `color`         | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | 主题颜色                                                          |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | 单选框、文字、内边距与间距的大小                                  |
| `variant`       | `'dot' \| 'outline'`                                                                                    | `'dot'`     | 选中时的样式                                                      |
| `className`     | `ClassValue`                                                                                            | -           | 卡片 class，与 `classNames.card` 同时设置时取代后者               |
| `classNames`    | `RadioClassNames`                                                                                       | -           | 各 slot 的 class                                                  |

### 子组件

| 子组件           | 说明                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| `RadioGroupRoot` | Radix `RadioGroup.Root`，管理选中的值                                                             |
| `RadioRoot`      | 容器，支持 `size`、`className` 和原生 `div` 属性                                                  |
| `RadioGroupItem` | 单选框按钮，支持 `color`、`size`、`variant`、`className` 和 Radix `RadioGroup.Item` 的属性        |
| `RadioIndicator` | 圆点，仅在选中时挂载，支持 `color`、`variant`、`className` 和 Radix `RadioGroup.Indicator` 的属性 |

### classNames 插槽

| Slot              | 对应元素         |
| ----------------- | ---------------- |
| `group`           | 单选框组的容器   |
| `root`            | `Radio` 的容器   |
| `control`         | 单选框按钮       |
| `indicator`       | 圆点             |
| `label`           | `Radio` 的标签   |
| `card`            | 卡片             |
| `cardContent`     | 卡片内容         |
| `cardTextContent` | 标题和描述的容器 |
| `cardLabel`       | 卡片标题         |
| `cardDescription` | 卡片描述         |

## 无障碍

- 请通过 `aria-label` 或 `aria-labelledby` 为每个单选框组提供名称。
- 没有 `label` 的选项需要设置 `aria-label`。
- `Tab` 键移入或移出单选框组，方向键在选项之间移动并选中。
- 整张卡片都是单选框的标签，请勿在其中放置链接或按钮。

## 注意事项

- 再次点击已选中的选项不会取消选择。如果用户需要撤销选择，请添加「无」之类的选项。
- 单独使用的 `RadioCard` 只有设置 `checked` 后才带有 `data-state`。自定义 class 用到 `data-[state=checked]` 时请设置它，`RadioCardGroup` 会自动处理。
- 可通过 `ConfigProvider` 的 `radio` 统一设置 `Radio`、`RadioGroup` 和 `RadioCardGroup` 的 `className`、`classNames`、`color` 和 `size`。`className` 作用于 `Radio` 的根元素和组的容器。
