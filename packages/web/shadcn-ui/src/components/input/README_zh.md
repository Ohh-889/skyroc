# Input 输入框

[English](./README.md) | 简体中文

单行文本输入框，两侧可放置内容，并支持清空图标。基于原生 `<input>` 封装，使用 `tailwind-variants` 管理样式。

输入密码请使用 [`Password`](../password)；需要步进按钮的数字输入请使用 [`NumberInput`](../number-input)；多行文本请使用 [`Textarea`](../textarea)；需要在输入框上拼接按钮或文本块时，请使用 [`InputGroup`](../input-group)。

## 使用

```tsx
import { Input } from '@skyroc/web-ui';

const Demo = () => (
  <Input
    aria-label="邮箱"
    placeholder="name@example.com"
    type="email"
  />
);
```

输入框宽度撑满容器。`type`、`maxLength`、`autoComplete` 等原生 `<input>` 属性会传给输入框。

### 受控

```tsx
const [value, setValue] = useState('');

<Input
  aria-label="姓名"
  value={value}
  onChange={event => setValue(event.target.value)}
/>;
```

### 前后内容

```tsx
<Input
  aria-label="搜索"
  leading={<Icon icon="lucide:search" />}
  placeholder="搜索"
  trailing={<Icon icon="lucide:mic" />}
/>
```

### 可清空

`clearable` 会添加清空图标，指针移到输入框上时显示。

```tsx
<Input
  clearable
  aria-label="姓名"
  defaultValue="Skyroc"
/>
```

清空时会触发 `onChange`，值为空字符串。`disabled` 或 `readOnly` 时不显示图标。

### 禁用与只读

```tsx
<Input
  disabled
  aria-label="账号"
  defaultValue="skyroc"
/>
```

`readOnly` 同时会禁用原生输入框：无法聚焦，原生表单提交时也不包含它的值。

### 在表单中使用

放在 `FormField` 中时，标签、值和错误信息会自动关联。

```tsx
<Form>
  <FormField
    label="用户名"
    name="username"
  >
    <Input />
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

`size` 取代了原生的 `size` 属性，宽度请通过 class 设置。

### 自定义样式

`className` 作用于外层容器，边框、背景和焦点环都在它上面，其他部分使用 `classNames`。

```tsx
<Input
  aria-label="姓名"
  className="w-80"
  classNames={{ control: 'text-center' }}
/>
```

## API

### Input

同时支持其他原生 `<input>` 属性。

| 属性           | 类型                                            | 默认值  | 说明                                                    |
| -------------- | ----------------------------------------------- | ------- | ------------------------------------------------------- |
| `value`        | `string \| number \| readonly string[]`         | -       | 值（受控）                                              |
| `defaultValue` | `string \| number \| readonly string[]`         | -       | 初始值（非受控）                                        |
| `onChange`     | `React.ChangeEventHandler<HTMLInputElement>`    | -       | 用户输入或清空时触发                                    |
| `leading`      | `ReactNode`                                     | -       | 输入框前的内容                                          |
| `trailing`     | `ReactNode`                                     | -       | 输入框和清空图标后的内容                                |
| `clearable`    | `boolean`                                       | `false` | 悬停时是否显示清空图标，禁用或只读时不显示              |
| `disabled`     | `boolean`                                       | `false` | 是否禁用                                                |
| `readOnly`     | `boolean`                                       | `false` | 是否只读，同时会禁用原生输入框                          |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | 高度、内边距和字号                                      |
| `className`    | `ClassValue`                                    | -       | 外层容器 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`   | `InputClassNames`                               | -       | 各插槽的 class                                          |

`ref` 指向原生 `<input>`。`style`、`data-*` 等其他属性也传给它，而不是外层容器。

### classNames 插槽

| Slot        | 对应元素                 |
| ----------- | ------------------------ |
| `root`      | 带边框和焦点环的外层容器 |
| `control`   | 原生 `<input>`           |
| `clearable` | 清空图标                 |

`InputClassNames` 中还有 `visible`，`Input` 没有使用它。

## 无障碍

- 请为每个输入框提供名称：使用 `FormField`、与 `id` 对应的 `<label>`，或 `aria-label`。占位文字不能代替标签。
- 清空图标只响应指针操作，无法聚焦，屏幕阅读器也不会播报。
- `leading` 和 `trailing` 中的图标不会成为输入框名称的一部分。

## 注意事项

- 默认关闭拼写检查和自动更正，可通过 `spellCheck` 和 `autoCorrect` 开启。
- 可通过 `ConfigProvider` 的 `input` 统一设置所有输入框的 `className` 和 `size`。
