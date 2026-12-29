# Password 密码输入框

[English](./README.md) | 简体中文

带显示/隐藏按钮的密码输入框。基于 [`Input`](../input) 封装，支持它的尺寸、前后内容和清空图标。

输入一次性验证码或 PIN 码，且每个字符占一格时，请使用 [`InputOTP`](../input-otp)。

## 使用

```tsx
import { Password } from '@skyroc/web-ui';

const Demo = () => (
  <Password
    aria-label="密码"
    autoComplete="current-password"
    placeholder="请输入密码"
  />
);
```

默认隐藏密码，设置 `defaultVisible` 可在初始时显示。

### 受控

```tsx
const [value, setValue] = useState('');

<Password
  aria-label="密码"
  value={value}
  onChange={event => setValue(event.target.value)}
/>;
```

### 受控显示状态

通过 `visible` 和 `onVisibleChange` 控制是否显示密码。例如，让两个输入框同时显示或隐藏。

```tsx
const [visible, setVisible] = useState(false);

<Password
  aria-label="新密码"
  autoComplete="new-password"
  visible={visible}
  onVisibleChange={setVisible}
/>
<Password
  aria-label="确认密码"
  autoComplete="new-password"
  visible={visible}
  onVisibleChange={setVisible}
/>
```

### 自动填充

`autoComplete` 默认为 `'off'`。登录表单请设为 `current-password`，注册和修改密码表单请设为 `new-password`，便于密码管理器填充或推荐密码。

### 自定义图标

图标表示当前状态：密码隐藏时显示 `hiddenIcon`，密码可见时显示 `visibleIcon`。

```tsx
import { Lock, LockOpen } from 'lucide-react';

<Password
  aria-label="密码"
  hiddenIcon={<Lock className="size-1em" />}
  visibleIcon={<LockOpen className="size-1em" />}
/>;
```

### 可清空

`clearable` 会添加清空图标，指针移到输入框上时显示。清空时会触发 `onChange`，值为空字符串。

```tsx
<Password
  clearable
  aria-label="密码"
/>
```

### 禁用

```tsx
<Password
  disabled
  aria-label="密码"
  defaultValue="abc123"
/>
```

显示/隐藏按钮也会一并禁用。`readOnly` 时按钮仍然可用，便于查看密码。

### 按钮文案

显示/隐藏按钮供屏幕阅读器读取的名称默认为 `Show password` 和 `Hide password`，可通过 `showLabel` 和 `hideLabel` 翻译。

```tsx
<Password
  aria-label="密码"
  hideLabel="隐藏密码"
  showLabel="显示密码"
/>
```

### 在表单中使用

放在 `FormField` 中时，标签、值和错误信息会自动关联。

```tsx
<Form>
  <FormField
    label="密码"
    name="password"
  >
    <Password autoComplete="current-password" />
  </FormField>
</Form>
```

### 尺寸

`size` 可选 `xs`、`sm`、`md`、`lg`、`xl` 和 `2xl`，高度和字号与 [`Input`](../input/README_zh.md#尺寸) 相同。

## API

### Password

同时支持其他 [`Input`](../input/README_zh.md#api) 属性和原生 `<input>` 属性，但不包括 `type`，它由显示状态决定。`ref` 指向原生 `<input>`。

| 属性              | 类型                                            | 默认值            | 说明                                                    |
| ----------------- | ----------------------------------------------- | ----------------- | ------------------------------------------------------- |
| `value`           | `string \| number \| readonly string[]`         | -                 | 值（受控）                                              |
| `defaultValue`    | `string \| number \| readonly string[]`         | -                 | 初始值（非受控）                                        |
| `onChange`        | `React.ChangeEventHandler<HTMLInputElement>`    | -                 | 用户输入或清空时触发                                    |
| `visible`         | `boolean`                                       | -                 | 是否显示密码（受控）                                    |
| `defaultVisible`  | `boolean`                                       | `false`           | 初始时是否显示密码（非受控）                            |
| `onVisibleChange` | `(visible: boolean) => void`                    | -                 | 点击显示/隐藏按钮时触发                                 |
| `hiddenIcon`      | `ReactNode`                                     | `<EyeOff />`      | 密码隐藏时的按钮图标                                    |
| `visibleIcon`     | `ReactNode`                                     | `<Eye />`         | 密码可见时的按钮图标                                    |
| `showLabel`       | `string`                                        | `'Show password'` | 密码隐藏时按钮的无障碍名称                              |
| `hideLabel`       | `string`                                        | `'Hide password'` | 密码可见时按钮的无障碍名称                              |
| `autoComplete`    | `string`                                        | `'off'`           | 浏览器自动填充提示                                      |
| `leading`         | `ReactNode`                                     | -                 | 输入框前的内容                                          |
| `trailing`        | `ReactNode`                                     | -                 | 清空图标与显示/隐藏按钮之间的内容                       |
| `clearable`       | `boolean`                                       | `false`           | 悬停时是否显示清空图标，禁用或只读时不显示              |
| `disabled`        | `boolean`                                       | `false`           | 是否禁用输入框和显示/隐藏按钮                           |
| `readOnly`        | `boolean`                                       | `false`           | 是否只读，同时会禁用原生输入框                          |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`            | 高度、内边距和字号                                      |
| `className`       | `ClassValue`                                    | -                 | 外层容器 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`      | `InputClassNames`                               | -                 | 各插槽的 class                                          |

### classNames 插槽

| Slot        | 对应元素                 |
| ----------- | ------------------------ |
| `root`      | 带边框和焦点环的外层容器 |
| `control`   | 原生 `<input>`           |
| `clearable` | 清空图标                 |
| `visible`   | 显示/隐藏按钮            |

## 无障碍

- 请为每个输入框提供名称：使用 `FormField`、与 `id` 对应的 `<label>`，或 `aria-label`。占位文字不能代替标签。
- 显示/隐藏按钮可以通过键盘聚焦和操作。请设置 `showLabel` 和 `hideLabel`，与页面语言保持一致。
- 清空图标只响应指针操作，无法聚焦，屏幕阅读器也不会播报。

## 注意事项

- 可通过 `ConfigProvider` 的 `password` 统一设置所有密码输入框的 `className`、`classNames`、`clearable`、`hiddenIcon`、`hideLabel`、`showLabel`、`size` 和 `visibleIcon`。`input` 的配置不会作用于 `Password`。
