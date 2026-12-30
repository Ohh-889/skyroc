# Textarea

English | [简体中文](./README_zh.md)

A multi-line text field with an optional character count. Built on the native `<textarea>`, and styled with `tailwind-variants`.

For a single line, use [`Input`](../input). To place buttons or a toolbar inside the border, or to grow with the content, use `InputGroupTextarea` from [`InputGroup`](../input-group).

## Usage

```tsx
import { Textarea } from '@skyroc/web-ui';

const Demo = () => (
  <Textarea
    aria-label="Note"
    placeholder="Write a note..."
  />
);
```

The field fills the width of its container. Native `<textarea>` attributes such as `rows`, `maxLength` and `readOnly` are passed to the textarea.

### Controlled

`onTextChange` receives the text directly. `onChange` is also available and receives the native event.

```tsx
const [value, setValue] = useState<TextareaProps['value']>('');

<Textarea
  aria-label="Note"
  value={value}
  onTextChange={setValue}
/>;
```

### Character count

`showCount` shows the count in the bottom corner. With `maxLength`, it is shown as `12 / 100`.

```tsx
<Textarea
  showCount
  aria-label="Bio"
  maxLength={100}
/>
```

The count is placed over the textarea, so long text can run underneath it. Add bottom padding to leave room.

```tsx
<Textarea
  showCount
  aria-label="Bio"
  classNames={{ content: 'pb-7' }}
/>
```

### Custom count

`countRender` receives the formatted text, such as `'12 / 100'`, not a number.

```tsx
<Textarea
  showCount
  aria-label="Bio"
  countRender={count => <span className="text-primary">{count} characters</span>}
/>
```

By default the count is the string's `length`, so an emoji can count as two or more. Pass `countGraphemes` to count the characters users see.

```tsx
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

const countGraphemes = (text: TextareaProps['value']) => Array.from(segmenter.segment(String(text ?? ''))).length;

<Textarea
  showCount
  aria-label="Message"
  countGraphemes={countGraphemes}
/>;
```

`countGraphemes` only changes the number shown. The browser still applies `maxLength` by `length`, so avoid using the two together.

### In a form

Inside `FormField`, the label, value and error message are connected automatically.

```tsx
<Form>
  <FormField
    label="Bio"
    name="bio"
  >
    <Textarea />
  </FormField>
</Form>
```

### Sizes

| Size  | Text | Minimum height |
| ----- | ---- | -------------- |
| `xs`  | 10px | 24px           |
| `sm`  | 12px | 28px           |
| `md`  | 14px | 32px           |
| `lg`  | 16px | 36px           |
| `xl`  | 18px | 40px           |
| `2xl` | 20px | 48px           |

The initial height comes from `rows`, which is 2 by default in browsers. Set `rows` or a `min-h-*` class for a taller field.

### Resizing

Users can drag the corner to change the height. Add `resize-none` to turn this off.

```tsx
<Textarea
  aria-label="Note"
  className="resize-none"
  rows={4}
/>
```

### Styling

`className` applies to the native `<textarea>`, which has the border, background and focus ring. Use `classNames` for the other parts.

```tsx
<Textarea
  showCount
  aria-label="Note"
  classNames={{
    content: 'min-h-28 bg-primary/5',
    count: 'text-primary',
    root: 'max-w-md'
  }}
/>
```

### Composing the parts

Use `TextareaRoot`, `TextareaContent` and `TextareaCount` when you need control over the markup. They hold no state, so pass `value` to both the textarea and the count.

```tsx
<TextareaRoot>
  <TextareaContent
    aria-label="Note"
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

Also accepts the other native `<textarea>` attributes.

| Prop             | Type                                            | Default | Description                                                            |
| ---------------- | ----------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `value`          | `string \| number \| readonly string[]`         | -       | Value, controlled                                                      |
| `defaultValue`   | `string \| number \| readonly string[]`         | -       | Initial value, uncontrolled                                            |
| `onTextChange`   | `(value: TextareaProps['value']) => void`       | -       | Called with the new text                                               |
| `onChange`       | `React.ChangeEventHandler<HTMLTextAreaElement>` | -       | Called with the native change event                                    |
| `maxLength`      | `number`                                        | -       | Maximum length; also shown in the count                                |
| `showCount`      | `boolean`                                       | `false` | Show the character count                                               |
| `countRender`    | `(count: string) => ReactNode`                  | -       | Custom count content; needs `showCount`                                |
| `countGraphemes` | `(input: TextareaProps['value']) => number`     | -       | Custom counting; not called when the value is empty                    |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Text size, padding and minimum height                                  |
| `className`      | `ClassValue`                                    | -       | Class of the textarea; replaces `classNames.content` when both are set |
| `classNames`     | `TextareaClassNames`                            | -       | Class for each slot                                                    |

`ref` points to the native `<textarea>`. Other props, including `style` and `data-*`, are also passed to it rather than to the root.

### Parts

| Part              | Element    | Description                                                                                               |
| ----------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `TextareaRoot`    | `div`      | Positioning container; accepts `size`, `className` and native attributes                                  |
| `TextareaContent` | `textarea` | The text field; accepts `size`, `className` and native attributes                                         |
| `TextareaCount`   | `div`      | The count; accepts `value`, `maxLength`, `countGraphemes`, `size`, `className` and a function as children |

### classNames slots

| Slot      | Element                                       |
| --------- | --------------------------------------------- |
| `root`    | Positioning container                         |
| `content` | Native `<textarea>`, with the border and ring |
| `count`   | Character count                               |

## Accessibility

- Give every textarea a name: use `FormField`, a `<label>` with a matching `id`, or `aria-label`. A placeholder is not a replacement for a label.
- The count is plain text that is not linked to the textarea, and changes are not announced. State the limit in the label or description as well.

## Notes

- `ConfigProvider` can set `className`, `classNames` and `size` for all textareas through `textarea`. Values set on a single textarea replace the global ones instead of merging with them.
