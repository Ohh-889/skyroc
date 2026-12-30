# Textarea 多行文本框

[English](./README.md) | 简体中文

多行文本输入框，可显示字数统计。基于原生 `<textarea>` 封装，使用 `tailwind-variants` 管理样式。

单行文本请使用 [`Input`](../input)；需要在边框内放置按钮或工具栏，或让高度随内容增长时，请使用 [`InputGroup`](../input-group) 的 `InputGroupTextarea`。

## 使用

```tsx
import { Textarea } from '@skyroc/web-ui';

const Demo = () => (
  <Textarea
    aria-label="备注"
    placeholder="请输入备注..."
  />
);
```

文本框宽度撑满容器。`rows`、`maxLength`、`readOnly` 等原生 `<textarea>` 属性会传给文本框。

### 受控

`onTextChange` 直接接收文本内容。也可以使用 `onChange`，它接收原生事件。

```tsx
const [value, setValue] = useState<TextareaProps['value']>('');

<Textarea
  aria-label="备注"
  value={value}
  onTextChange={setValue}
/>;
```

### 字数统计

`showCount` 会在底部角落显示字数。设置了 `maxLength` 时，显示为 `12 / 100` 的形式。

```tsx
<Textarea
  showCount
  aria-label="简介"
  maxLength={100}
/>
```

字数叠放在文本框上方，文字较多时可能被遮挡。可以增加底部内边距来留出空间。

```tsx
<Textarea
  showCount
  aria-label="简介"
  classNames={{ content: 'pb-7' }}
/>
```

### 自定义字数

`countRender` 接收的是格式化后的文本，如 `'12 / 100'`，而不是数字。

```tsx
<Textarea
  showCount
  aria-label="简介"
  countRender={count => <span className="text-primary">已输入 {count}</span>}
/>
```

默认按字符串的 `length` 计数，因此一个 emoji 可能算作两个或更多字符。需要按用户看到的字符计数时，请传入 `countGraphemes`。

```tsx
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

const countGraphemes = (text: TextareaProps['value']) => Array.from(segmenter.segment(String(text ?? ''))).length;

<Textarea
  showCount
  aria-label="消息"
  countGraphemes={countGraphemes}
/>;
```

`countGraphemes` 只影响显示的数字，浏览器仍按 `length` 限制 `maxLength`，因此不建议两者同时使用。

### 在表单中使用

放在 `FormField` 中时，标签、值和错误信息会自动关联。

```tsx
<Form>
  <FormField
    label="简介"
    name="bio"
  >
    <Textarea />
  </FormField>
</Form>
```

### 尺寸

| 尺寸  | 字号 | 最小高度 |
| ----- | ---- | -------- |
| `xs`  | 10px | 24px     |
| `sm`  | 12px | 28px     |
| `md`  | 14px | 32px     |
| `lg`  | 16px | 36px     |
| `xl`  | 18px | 40px     |
| `2xl` | 20px | 48px     |

初始高度由 `rows` 决定，浏览器默认为 2 行。需要更高时，请设置 `rows` 或 `min-h-*`。

### 调整大小

用户可以拖动右下角调整高度。加上 `resize-none` 可关闭该功能。

```tsx
<Textarea
  aria-label="备注"
  className="resize-none"
  rows={4}
/>
```

### 自定义样式

`className` 作用于原生 `<textarea>`，边框、背景和焦点环都在它上面，其他部分使用 `classNames`。

```tsx
<Textarea
  showCount
  aria-label="备注"
  classNames={{
    content: 'min-h-28 bg-primary/5',
    count: 'text-primary',
    root: 'max-w-md'
  }}
/>
```

### 组合使用

需要控制结构时，可使用 `TextareaRoot`、`TextareaContent` 和 `TextareaCount`。它们不保存状态，请将 `value` 同时传给文本框和字数统计。

```tsx
<TextareaRoot>
  <TextareaContent
    aria-label="备注"
    maxLength={100}
    value={value}
    onChange={event => setValue(event.target.value)}
  />
  <TextareaCount
    maxLength={100}
    value={value}
  />
</TextareaRoot>
```

## API

### Textarea

同时支持其他原生 `<textarea>` 属性。

| 属性             | 类型                                            | 默认值  | 说明                                                     |
| ---------------- | ----------------------------------------------- | ------- | -------------------------------------------------------- |
| `value`          | `string \| number \| readonly string[]`         | -       | 值（受控）                                               |
| `defaultValue`   | `string \| number \| readonly string[]`         | -       | 初始值（非受控）                                         |
| `onTextChange`   | `(value: TextareaProps['value']) => void`       | -       | 内容变化时触发，参数为新的文本                           |
| `onChange`       | `React.ChangeEventHandler<HTMLTextAreaElement>` | -       | 内容变化时触发，参数为原生事件                           |
| `maxLength`      | `number`                                        | -       | 最大长度，同时显示在字数统计中                           |
| `showCount`      | `boolean`                                       | `false` | 是否显示字数统计                                         |
| `countRender`    | `(count: string) => ReactNode`                  | -       | 自定义字数内容，需开启 `showCount`                       |
| `countGraphemes` | `(input: TextareaProps['value']) => number`     | -       | 自定义计数方式，内容为空时不会调用                       |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | 字号、内边距和最小高度                                   |
| `className`      | `ClassValue`                                    | -       | 文本框 class，与 `classNames.content` 同时设置时取代后者 |
| `classNames`     | `TextareaClassNames`                            | -       | 各插槽的 class                                           |

`ref` 指向原生 `<textarea>`。`style`、`data-*` 等其他属性也传给它，而不是外层容器。

### 子组件

| 子组件            | 元素       | 说明                                                                                            |
| ----------------- | ---------- | ----------------------------------------------------------------------------------------------- |
| `TextareaRoot`    | `div`      | 定位容器，支持 `size`、`className` 和原生属性                                                   |
| `TextareaContent` | `textarea` | 文本框，支持 `size`、`className` 和原生属性                                                     |
| `TextareaCount`   | `div`      | 字数统计，支持 `value`、`maxLength`、`countGraphemes`、`size`、`className`，`children` 须为函数 |

### classNames 插槽

| Slot      | 对应元素                          |
| --------- | --------------------------------- |
| `root`    | 定位容器                          |
| `content` | 带边框和焦点环的原生 `<textarea>` |
| `count`   | 字数统计                          |

## 无障碍

- 请为每个文本框提供名称：使用 `FormField`、与 `id` 对应的 `<label>`，或 `aria-label`。占位文字不能代替标签。
- 字数统计是普通文本，没有与文本框关联，变化时也不会播报。请在标签或描述中同时说明字数限制。

## 注意事项

- 可通过 `ConfigProvider` 的 `textarea` 统一设置所有文本框的 `className`、`classNames` 和 `size`。单个文本框上的设置会取代全局设置，而不是合并。
