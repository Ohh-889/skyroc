# NumberInput 数字输入框

[English](./README.md) | 简体中文

带增减按钮的数字输入框，支持范围限制、步长、方向键操作和清空图标。基于原生 `<input>` 封装，使用 `tailwind-variants` 管理样式。

输入普通文本请使用 [`Input`](../input)；输入验证码请使用 [`InputOTP`](../input-otp)。

## 使用

```tsx
import { NumberInput } from '@skyroc/web-ui';

const Demo = () => (
  <NumberInput
    aria-label="数量"
    defaultValue={1}
  />
);
```

输入框宽度撑满容器。

### 受控

使用 `onValueChange`，参数为数字，输入框为空时为 `undefined`。键入、点击按钮、按方向键和清空时都会触发。

```tsx
const [value, setValue] = useState<number | string | undefined>(1);

<NumberInput
  aria-label="数量"
  value={value}
  onValueChange={setValue}
/>;
```

如果受控且初始为空，请传 `''` 而不是 `undefined`。

### 范围与步长

```tsx
<NumberInput
  aria-label="音量"
  defaultValue={50}
  max={100}
  min={0}
  step={5}
/>
```

值到达边界时，对应的按钮会禁用。输入框为空时，从 `0` 开始增减。

`step` 只作用于按钮和方向键，键入的值不会按步长取整。范围限制在失焦或按下 Enter 时生效，因此键入过程中 `onValueChange` 可能收到超出范围的数字。

### 居中

`center` 会让数值居中，并将减少按钮移到左侧。

```tsx
<NumberInput
  center
  aria-label="数量"
  defaultValue={1}
/>
```

### 可清空

`clearable` 会添加清空图标，指针移到输入框上时显示。

```tsx
<NumberInput
  clearable
  aria-label="数量"
  defaultValue={1}
/>
```

输入框为空、`disabled` 或 `readOnly` 时不显示图标。

### 图标与前后内容

```tsx
<NumberInput
  aria-label="价格"
  decrementIcon={<Icon icon="lucide:arrow-down" />}
  incrementIcon={<Icon icon="lucide:arrow-up" />}
  leading="¥"
/>
```

`trailing` 位于输入框和清空图标之后、增减按钮之前。

### 禁用与只读

```tsx
<NumberInput
  disabled
  aria-label="数量"
  defaultValue={1}
/>
```

两者都会同时禁用按钮和方向键。`readOnly` 时输入框仍可聚焦。

### 在表单中使用

放在 `FormField` 中时，标签、值和错误信息会自动关联。与 `Input` 一样，表单默认保存字符串；需要保存数字时，请将 `trigger` 和 `validateTrigger` 设为 `onValueChange`。

```tsx
<Form>
  <FormField
    label="数量"
    name="quantity"
    trigger="onValueChange"
    validateTrigger="onValueChange"
  >
    <NumberInput />
  </FormField>
</Form>
```

### 尺寸

| 尺寸  | 高度 | 字号 |
| ----- | ---- | ---- |
| `xs`  | 24px | 10px |
| `sm`  | 28px | 12px |
| `md`  | 32px | 14px |
| `lg`  | 36px | 16px |
| `xl`  | 40px | 18px |
| `2xl` | 48px | 20px |

### 自定义样式

`className` 作用于外层容器，边框、背景和焦点环都在它上面，其他部分使用 `classNames`。

```tsx
<NumberInput
  aria-label="数量"
  className="w-40"
  classNames={{ control: 'font-medium' }}
/>
```

## API

### NumberInput

同时支持其他原生 `<input>` 属性。

| 属性            | 类型                                                   | 默认值      | 说明                                                    |
| --------------- | ------------------------------------------------------ | ----------- | ------------------------------------------------------- |
| `value`         | `number \| string`                                     | -           | 值（受控）                                              |
| `defaultValue`  | `number \| string`                                     | -           | 初始值（非受控）                                        |
| `onValueChange` | `(value: number \| string \| undefined) => void`       | -           | 值变化时触发，参数为数字，为空时是 `undefined`          |
| `onChange`      | `React.ChangeEventHandler<HTMLInputElement>`           | -           | 原生事件，键入、增减和清空时触发                        |
| `min`           | `number`                                               | -           | 最小值                                                  |
| `max`           | `number`                                               | -           | 最大值                                                  |
| `step`          | `number`                                               | `1`         | 按钮和方向键每次增减的量                                |
| `center`        | `boolean`                                              | `false`     | 数值是否在两个按钮之间居中                              |
| `clearable`     | `boolean`                                              | `false`     | 悬停时是否显示清空图标                                  |
| `decrementIcon` | `ReactNode`                                            | `<Minus />` | 减少按钮的图标                                          |
| `incrementIcon` | `ReactNode`                                            | `<Plus />`  | 增加按钮的图标                                          |
| `leading`       | `ReactNode`                                            | -           | 输入框前的内容                                          |
| `trailing`      | `ReactNode`                                            | -           | 输入框和清空图标后的内容                                |
| `disabled`      | `boolean`                                              | `false`     | 是否禁用输入框和按钮                                    |
| `readOnly`      | `boolean`                                              | `false`     | 是否只读，仍可聚焦                                      |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`        | `'md'`      | 高度、内边距和字号                                      |
| `className`     | `ClassValue`                                           | -           | 外层容器 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`    | `NumberInputClassNames`                                | -           | 各插槽的 class                                          |
| `controlProps`  | `Omit<NumberInputControlProps, 'onChange' \| 'value'>` | -           | 传给原生 `<input>` 的额外属性                           |

`ref` 指向原生 `<input>`。`style`、`data-*` 等其他属性也传给它，而不是外层容器。

### classNames 插槽

| Slot        | 对应元素                 |
| ----------- | ------------------------ |
| `root`      | 带边框和焦点环的外层容器 |
| `control`   | 原生 `<input>`           |
| `clearable` | 清空图标                 |
| `decrement` | 减少按钮                 |
| `increment` | 增加按钮                 |

## 无障碍

- 请为每个输入框提供名称：使用 `FormField`、与 `id` 对应的 `<label>`，或 `aria-label`。
- 输入框的角色为 `spinbutton`。两个按钮的名称为 “Decrement” 和 “Increment”，Tab 键会跳过它们，键盘用户通过方向键调整数值。
- 清空图标只响应指针操作。

| 按键        | 操作             |
| ----------- | ---------------- |
| `ArrowUp`   | 按 `step` 增加   |
| `ArrowDown` | 按 `step` 减少   |
| `Enter`     | 应用范围限制     |
| `Escape`    | 使输入框失去焦点 |

## 注意事项

- 移动端键盘带小数点，但可能没有负号。需要输入负数时，请设置 `inputMode="text"`。
- 在 `onKeyDown` 中调用 `event.preventDefault()` 可以禁用内置按键操作。
- 可通过 `ConfigProvider` 的 `numberInput` 统一设置所有数字输入框的 `center`、`className`、`classNames` 和 `size`。
