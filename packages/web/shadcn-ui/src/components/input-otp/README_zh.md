# InputOTP 验证码输入框

[English](./README.md) | 简体中文

用于输入一次性密码和验证码，每个字符占一格。支持粘贴和短信验证码自动填充。基于 [input-otp](https://github.com/guilhermerodz/input-otp) 构建，使用 `tailwind-variants` 管理样式。

有两种使用方式：

- **`InputOTP`**：设置 `inputCount` 后自动渲染所有格子，适合大多数场景。
- **`InputOtpRoot` / `InputOTPGroup` / `InputOTPSlot` / `InputOTPSeparator`**：自行组合各个子组件，例如将验证码分成几组。

## 使用

```tsx
import { InputOTP } from '@skyroc/web-ui';

const Demo = () => (
  <InputOTP
    aria-label="验证码"
    inputCount={6}
    onComplete={code => verifyCode(code)}
  />
);
```

填满最后一格时触发 `onComplete`。

### 受控

`value` 是一个完整的字符串，不是数组。

```tsx
const [code, setCode] = useState('');

<InputOTP
  aria-label="验证码"
  value={code}
  onChange={setCode}
/>;
```

### 限制字符

默认可以输入任意字符，移动端弹出数字键盘并不会限制输入内容。需要限制时请使用 `pattern`。每次输入都会校验，因此它也必须能匹配尚未填完的内容。

```tsx
<InputOTP
  aria-label="验证码"
  pattern="^\d+$"
/>
```

验证码包含字母时，还需设置 `inputMode="text"`，让移动端弹出完整键盘。

```tsx
<InputOTP
  aria-label="邀请码"
  inputMode="text"
  pattern="^[a-zA-Z0-9]+$"
/>
```

### 粘贴带格式的验证码

使用 `pasteTransformer` 处理粘贴的文本，如 `123-456`。

```tsx
<InputOTP
  aria-label="验证码"
  pasteTransformer={text => text.replace(/\D/g, '')}
  pattern="^\d+$"
/>
```

### 分隔符

设置 `separator` 后，格子彼此分开，每两格之间显示一个分隔符。传入 `true` 使用默认图标，也可以传入自己的文本或元素。

```tsx
<InputOTP
  separator
  aria-label="验证码"
/>

<InputOTP
  aria-label="验证码"
  separator="-"
/>
```

只想在分组之间显示分隔符时，请参阅[组合子组件](#组合子组件)。

### 占位符

值为空时显示 `placeholder`。传入单个字符时，每个格子都会显示它；传入多个字符时，按顺序每格显示一个。

```tsx
<InputOTP
  aria-label="验证码"
  placeholder="○"
/>
```

### 隐藏内容

`mask` 会用 `●` 代替每个字符。它只影响显示，不影响实际的值。

```tsx
<InputOTP
  mask
  aria-label="PIN 码"
  inputCount={4}
/>
```

### 尺寸

| 尺寸  | 格子大小 | 字号 |
| ----- | -------- | ---- |
| `xs`  | 24px     | 10px |
| `sm`  | 28px     | 12px |
| `md`  | 32px     | 14px |
| `lg`  | 36px     | 16px |
| `xl`  | 40px     | 18px |
| `2xl` | 48px     | 20px |

### 组合子组件

外层容器没有默认布局，需通过 `containerClassName` 设置。`maxLength` 必须与格子数量一致。`size` 需要分别传给每个分组、格子和分隔符。

```tsx
<InputOtpRoot
  aria-label="验证码"
  containerClassName="flex items-center gap-2"
  maxLength={6}
>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOtpRoot>
```

`InputOtpRoot` 也支持用 `render` 函数代替 `children`，参数包含 `slots`、`isFocused` 和 `isHovering`。组合使用时，`placeholder` 需要为每个格子提供一个字符。

## API

### InputOTP

同时支持原生 `input` 元素的属性，如 `name`、`disabled` 和 `autoFocus`。`ref` 指向 `input` 元素。

| 属性                          | 类型                                            | 默认值             | 说明                                                             |
| ----------------------------- | ----------------------------------------------- | ------------------ | ---------------------------------------------------------------- |
| `inputCount`                  | `number`                                        | `6`                | 格子数量                                                         |
| `value`                       | `string`                                        | -                  | 值（受控）                                                       |
| `defaultValue`                | `string`                                        | -                  | 初始值（非受控）                                                 |
| `onChange`                    | `(value: string) => void`                       | -                  | 值变化时触发，参数是新的值而不是事件对象                         |
| `onComplete`                  | `(value: string) => void`                       | -                  | 所有格子填满时触发                                               |
| `pattern`                     | `string`                                        | -                  | 值必须匹配的正则表达式，不匹配的输入会被拒绝                     |
| `inputMode`                   | `string`                                        | `'numeric'`        | 移动端弹出的键盘类型                                             |
| `pasteTransformer`            | `(pasted: string) => string`                    | -                  | 转换粘贴的文本                                                   |
| `placeholder`                 | `string`                                        | -                  | 值为空时显示的占位字符                                           |
| `mask`                        | `boolean`                                       | `false`            | 是否用 `●` 代替字符                                              |
| `separator`                   | `ReactNode`                                     | -                  | 格子之间的分隔符，`true` 表示使用默认图标                        |
| `size`                        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`             | 格子大小与字号                                                   |
| `pushPasswordManagerStrategy` | `'increase-width' \| 'none'`                    | `'increase-width'` | 为密码管理器的图标留出空间，避免遮挡格子                         |
| `containerClassName`          | `string`                                        | -                  | 外层容器的 class                                                 |
| `className`                   | `ClassValue`                                    | -                  | 隐藏的 `input` 的 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`                  | `InputOTPClassNames`                            | -                  | 各插槽的 class                                                   |
| `groupProps`                  | `InputOTPGroupProps`                            | -                  | 传给 `InputOTPGroup` 的属性                                      |
| `slotProps`                   | `Omit<InputOTPSlotProps, 'index'>`              | -                  | 传给每个 `InputOTPSlot` 的属性                                   |
| `separatorProps`              | `InputOTPSeparatorProps`                        | -                  | 传给每个 `InputOTPSeparator` 的属性                              |

### 子组件

| 子组件              | 主要属性                                                 | 说明                                  |
| ------------------- | -------------------------------------------------------- | ------------------------------------- |
| `InputOtpRoot`      | `maxLength`、`value`、`onChange`、`onComplete`、`render` | 外层容器与隐藏的 `input`              |
| `InputOTPGroup`     | `separate`、`size`                                       | 一组格子，`separate` 会添加间距       |
| `InputOTPSlot`      | `index`、`mask`、`separate`、`size`                      | 单个格子，`separate` 使其拥有独立边框 |
| `InputOTPSeparator` | `children`、`size`                                       | 分隔符，默认显示图标                  |

### classNames 插槽

| Slot        | 对应元素                     |
| ----------- | ---------------------------- |
| `root`      | 覆盖整个输入区的隐藏 `input` |
| `group`     | 格子的容器                   |
| `input`     | 每个格子                     |
| `separator` | 每个分隔符                   |

## 无障碍

- 请始终提供名称，可使用 `aria-label`，或通过 `id` 关联 `Label`。对辅助技术来说，整个组件是一个文本输入框。

## 注意事项

- 设置外边距等外层样式时，请使用 `containerClassName`；`className` 作用于隐藏的 `input`。
- `groupProps`、`slotProps` 和 `separatorProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 可通过 `ConfigProvider` 的 `inputOtp` 统一设置所有 `InputOTP` 的 `className`、`classNames` 和 `size`。
