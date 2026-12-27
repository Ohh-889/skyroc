# CodeBlock

English | [简体中文](./README_zh.md)

Shows code, terminal output or a diff, with an optional title, line numbers, copy button and footer. Styled with `tailwind-variants`.

There are two ways to use it:

- **`CodeBlock`**: pass `code`, `title`, `actions` and `footer` to render the full structure. Suits most cases.
- **`CodeBlockRoot` / `CodeBlockHeader` / `CodeBlockTitle` / `CodeBlockActions` / `CodeBlockCopyButton` / `CodeBlockContent` / `CodeBlockHighlight` / `CodeBlockLine` / `CodeBlockFooter`**: compose the parts yourself for full control.

## Usage

```tsx
import { CodeBlock } from '@skyroc/web-ui';

const Demo = () => (
  <CodeBlock
    code={'const a = 1;\nconst b = 2;'}
    lineNumbers
    title="index.ts"
  />
);
```

Without a `title` there is no header: the actions float at the top end and show on hover or focus, and always on touch screens.

### Line numbers and wrapping

`lineNumbers` shows line numbers and `startLine` sets the first one. Long lines scroll horizontally by default; set `wrap` to wrap them.

```tsx
<CodeBlock
  code={snippet}
  lineNumbers
  startLine={42}
  wrap
/>
```

### Diff and highlighted lines

Pass `CodeBlockLine` elements as `children` to display them in place of `code`. `code` is still the text to copy; without it there is no copy button.

```tsx
<CodeBlock
  code="const a = 2;"
  title="index.ts"
>
  <CodeBlockLine variant="removed">const a = 1;</CodeBlockLine>
  <CodeBlockLine variant="added">const a = 2;</CodeBlockLine>
  <CodeBlockLine variant="highlighted">console.log(a);</CodeBlockLine>
</CodeBlock>
```

### Syntax highlighting

Set `language` to highlight `code` with [Shiki](https://shiki.style). Shiki and the language load on first use; plain text shows until then.

```tsx
<CodeBlock
  code={code}
  language="ts"
/>
```

Supported: `bash`, `css`, `diff`, `go`, `html`, `java`, `javascript`, `json`, `jsx`, `markdown`, `python`, `sql`, `tsx`, `typescript`, `vue`, `yaml` and common aliases such as `js`, `ts`, `sh` and `yml`. Use `ansi` for colored terminal output. Other languages show plain text.

Use `CodeBlockHighlight` when composing the parts. To set a `variant` on highlighted lines, get the nodes of each line from `useHighlightedCode`:

```tsx
const lines = useHighlightedCode(code, 'ts');

<CodeBlock code={code}>
  {lines.map((line, index) => (
    <CodeBlockLine
      key={index}
      variant={index === 2 ? 'highlighted' : 'default'}
    >
      {line}
    </CodeBlockLine>
  ))}
</CodeBlock>;
```

### Limiting the height

```tsx
<CodeBlock
  classNames={{ content: 'max-h-64' }}
  code={log}
/>
```

### Composing the parts

`size` and `variant` only need to be set on `CodeBlockRoot`.

```tsx
<CodeBlockRoot size="sm">
  <CodeBlockHeader>
    <CodeBlockTitle>Terminal</CodeBlockTitle>
    <CodeBlockActions>
      <CodeBlockCopyButton value={output} />
    </CodeBlockActions>
  </CodeBlockHeader>
  <CodeBlockContent wrap>{output}</CodeBlockContent>
</CodeBlockRoot>
```

## API

### CodeBlock

Also accepts native `div` props. `ref` points to the root element.

| Prop              | Type                                            | Default     | Description                                                   |
| ----------------- | ----------------------------------------------- | ----------- | ------------------------------------------------------------- |
| `code`            | `string`                                        | -           | Source text, also the text to copy                            |
| `children`        | `ReactNode`                                     | -           | `CodeBlockLine` elements displayed in place of `code`         |
| `title`           | `ReactNode`                                     | -           | Title, truncated when too long                                |
| `actions`         | `ReactNode`                                     | -           | Extra action buttons before the copy button                   |
| `footer`          | `ReactNode`                                     | -           | Content below the code                                        |
| `copyable`        | `boolean`                                       | `true`      | Whether to show the copy button; needs `code`                 |
| `language`        | `string`                                        | -           | Language of `code`; turns on syntax highlighting              |
| `lineNumbers`     | `boolean`                                       | `false`     | Whether to show line numbers                                  |
| `startLine`       | `number`                                        | `1`         | Number of the first line                                      |
| `wrap`            | `boolean`                                       | `false`     | Whether to wrap long lines                                    |
| `variant`         | `'default' \| 'destructive'`                    | `'default'` | Visual treatment; `destructive` is for failed output          |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | Font size and padding                                         |
| `className`       | `ClassValue`                                    | -           | Class of the root element; replaces `classNames.root` if both |
| `classNames`      | `CodeBlockClassNames`                           | -           | Class of each slot                                            |
| `headerProps`     | `CodeBlockHeaderProps`                          | -           | Props for `CodeBlockHeader`                                   |
| `titleProps`      | `CodeBlockTitleProps`                           | -           | Props for `CodeBlockTitle`                                    |
| `actionsProps`    | `CodeBlockActionsProps`                         | -           | Props for `CodeBlockActions`                                  |
| `copyButtonProps` | `Partial<CodeBlockCopyButtonProps>`             | -           | Props for `CodeBlockCopyButton`                               |
| `contentProps`    | `CodeBlockContentProps`                         | -           | Props for `CodeBlockContent`                                  |
| `footerProps`     | `CodeBlockFooterProps`                          | -           | Props for `CodeBlockFooter`                                   |

### CodeBlockCopyButton

Accepts `Button` props except `asChild` and `children`.

| Prop          | Type     | Default    | Description                                                |
| ------------- | -------- | ---------- | ---------------------------------------------------------- |
| `value`       | `string` | -          | Text to copy, required                                     |
| `copyLabel`   | `string` | `'Copy'`   | Accessible name before copying                             |
| `copiedLabel` | `string` | `'Copied'` | Accessible name after copying, announced to screen readers |

### CodeBlockLine

| Prop      | Type                                                 | Default     | Description                             |
| --------- | ---------------------------------------------------- | ----------- | --------------------------------------- |
| `variant` | `'default' \| 'added' \| 'removed' \| 'highlighted'` | `'default'` | `added` and `removed` show a `+` or `−` |

### classNames slots

`root`, `header`, `title`, `actions`, `copyButton`, `content` and `footer`, each for the part of the same name.

## Accessibility

- The code area is focusable so it can be scrolled by keyboard. Set `contentProps={{ tabIndex: -1 }}` to opt out.
- Code always reads left to right; the header follows the page direction.
- Line numbers and diff markers are not copied with a selection. Screen readers skip line numbers in browsers that support alternative text for generated content.

## Notes

- Copying relies on `navigator.clipboard`, which is only available on HTTPS or localhost. Elsewhere clicking does nothing.
- A `className` inside `titleProps`, `contentProps` and similar replaces the matching `classNames` entry instead of merging with it.
- Use `codeBlock` in `ConfigProvider` to set `className`, `classNames`, `copyable`, `copyButtonProps`, `lineNumbers`, `size`, `variant` and `wrap` for every code block.
