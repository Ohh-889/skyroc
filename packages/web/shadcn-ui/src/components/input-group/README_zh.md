# InputGroup 输入框组合

[English](./README.md) | 简体中文

将输入框或文本域与图标、文字、按钮组合在同一个边框内。使用 `tailwind-variants` 管理样式。

- **`InputGroup`**：带边框的外层容器。
- **`InputGroupInput` / `InputGroupTextarea`**：输入控件，每组使用一个。
- **`InputGroupAddon`**：放置控件周围的内容。
- **`InputGroupText` / `InputGroupButton`**：在 addon 中使用的文字和按钮。

如果只需要在单行输入框中加图标，使用 [`Input`](../input) 的 `leading` 和 `trailing` 更简洁。

## 使用

```tsx
import { InputGroup, InputGroupAddon, InputGroupInput } from '@skyroc/web-ui';
import { Search } from 'lucide-react';

const Demo = () => (
  <InputGroup>
    <InputGroupInput
      aria-label="搜索"
      placeholder="搜索..."
    />
    <InputGroupAddon>
      <Search />
    </InputGroupAddon>
  </InputGroup>
);
```

addon 默认位于起始侧。控件和 addon 必须是 `InputGroup` 的直接子元素。图标没有设置 `size-*` 类名时，大小跟随文字。

点击 addon 会聚焦控件，点在按钮上时除外。

### 位置

通过 addon 的 `align` 设置。显示位置由它决定，与 JSX 中的书写顺序无关。

| `align`        | 位置                             |
| -------------- | -------------------------------- |
| `inline-start` | 与控件同行，位于控件之前（默认） |
| `inline-end`   | 与控件同行，位于控件之后         |
| `block-start`  | 在控件上方独占一行               |
| `block-end`    | 在控件下方独占一行               |

```tsx
<InputGroup>
  <InputGroupInput
    aria-label="网站"
    placeholder="example"
  />
  <InputGroupAddon>
    <InputGroupText>https://</InputGroupText>
  </InputGroupAddon>
  <InputGroupAddon align="inline-end">
    <InputGroupText>.com</InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### 按钮

```tsx
<InputGroup>
  <InputGroupInput
    aria-label="搜索"
    placeholder="搜索..."
  />
  <InputGroupAddon align="inline-end">
    <InputGroupButton onClick={() => console.log('search')}>搜索</InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

`InputGroupButton` 是小尺寸的 ghost [`Button`](../button)。它的 `type` 为 `'button'`，需要提交表单时请设置 `type="submit"`。

### 文本域

在支持 `field-sizing` 的浏览器中，`InputGroupTextarea` 的高度会随内容增长，可用 `max-h-*` 限制。`block-end` 的 addon 适合用作工具栏。

```tsx
const [value, setValue] = useState('');

<InputGroup>
  <InputGroupTextarea
    aria-label="消息"
    className="max-h-40"
    maxLength={280}
    placeholder="输入任何问题..."
    value={value}
    onChange={event => setValue(event.target.value)}
  />
  <InputGroupAddon align="block-end">
    <InputGroupText>{value.length} / 280</InputGroupText>
    <InputGroupButton
      className="ms-auto"
      color="primary"
      disabled={!value}
      variant="solid"
    >
      发送
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>;
```

### 校验失败与禁用

在控件上设置 `aria-invalid`，整组会显示红色边框。

```tsx
<InputGroup>
  <InputGroupInput
    aria-invalid
    aria-label="邮箱"
    type="email"
  />
  <InputGroupAddon>
    <Mail />
  </InputGroupAddon>
</InputGroup>
```

控件的 `disabled` 只禁用控件本身，组内的按钮需要单独禁用。

### 尺寸

| 尺寸  | 最小高度 | 字号 |
| ----- | -------- | ---- |
| `xs`  | 24px     | 10px |
| `sm`  | 28px     | 12px |
| `md`  | 32px     | 14px |
| `lg`  | 36px     | 16px |
| `xl`  | 40px     | 18px |
| `2xl` | 48px     | 20px |

在 `InputGroup` 上设置 `size`，会控制整组的高度、字号和内边距。它不影响 `InputGroupButton` 的大小和 addon 内各项的间距，这两者需要单独设置 `size`。

```tsx
<InputGroup size="lg">
  <InputGroupInput aria-label="金额" />
  <InputGroupAddon>
    <InputGroupText>$</InputGroupText>
  </InputGroupAddon>
  <InputGroupAddon align="inline-end">
    <InputGroupButton size="sm">最大</InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

### 自定义样式

各部分分别使用自己的 `className`，没有 `classNames` 属性。

```tsx
<InputGroup className="max-w-80 rounded-full">
  <InputGroupInput
    aria-label="搜索"
    className="font-medium"
  />
  <InputGroupAddon className="text-primary">
    <Search />
  </InputGroupAddon>
</InputGroup>
```

## API

### InputGroup

同时支持原生 `div` 的属性。

| 属性        | 类型                                            | 默认值 | 说明                     |
| ----------- | ----------------------------------------------- | ------ | ------------------------ |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'` | 整组的高度、字号和内边距 |
| `className` | `ClassValue`                                    | -      | 容器 class               |

### InputGroupAddon

同时支持原生 `div` 的属性。

| 属性        | 类型                                                             | 默认值           | 说明               |
| ----------- | ---------------------------------------------------------------- | ---------------- | ------------------ |
| `align`     | `'inline-start' \| 'inline-end' \| 'block-start' \| 'block-end'` | `'inline-start'` | 相对控件的位置     |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                  | `'md'`           | addon 内各项的间距 |
| `className` | `ClassValue`                                                     | -                | addon 的 class     |

### InputGroupButton

支持 `Button` 的所有属性，默认值如下：

| 属性      | 默认值     |
| --------- | ---------- |
| `variant` | `'ghost'`  |
| `color`   | `'accent'` |
| `size`    | `'xs'`     |
| `shadow`  | `'none'`   |
| `type`    | `'button'` |

### 其他子组件

`InputGroupInput`、`InputGroupTextarea` 和 `InputGroupText` 分别支持原生 `input`、`textarea` 和 `span` 的属性以及 `className`。不支持 `input` 原生的 `size` 属性。

## 无障碍

- 请通过 `<label>` 或 `aria-label` 为控件设置标签，addon 中的文字不会作为控件的标签。
- 只有图标的按钮需要设置 `aria-label`。
- 屏幕阅读器和 `Tab` 键按 JSX 中的顺序访问，而不是显示顺序。显示在控件之前的按钮，在 JSX 中也请写在控件之前。
- 整组和各 addon 都带有 `role="group"`，可在 `InputGroup` 上设置 `aria-label` 为整组命名。

## 注意事项

- `align` 跟随阅读方向，RTL 下 `inline-start` 位于右侧。
- 控件聚焦时，焦点环显示在整组外围；按钮聚焦时显示自己的焦点环。
- 可通过 `ConfigProvider` 的 `inputGroup` 统一设置所有 `InputGroup` 的 `className` 和 `size`。
