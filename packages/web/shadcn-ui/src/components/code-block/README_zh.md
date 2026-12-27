# CodeBlock 代码块

[English](./README.md) | 简体中文

展示代码、终端输出或 diff，可带标题、行号、复制按钮和底部内容。使用 `tailwind-variants` 管理样式。

有两种用法：

- **`CodeBlock`**：传入 `code`、`title`、`actions`、`footer`，自动渲染完整结构，适合大多数场景。
- **`CodeBlockRoot` / `CodeBlockHeader` / `CodeBlockTitle` / `CodeBlockActions` / `CodeBlockCopyButton` / `CodeBlockContent` / `CodeBlockHighlight` / `CodeBlockLine` / `CodeBlockFooter`**：需要完全控制结构时，自行组合各部分。

## 使用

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

不传 `title` 时没有头部，操作按钮浮动在右上角，悬停或聚焦时显示，触屏设备上始终显示。

### 行号与换行

`lineNumbers` 显示行号，`startLine` 设置起始行号。长行默认横向滚动，设置 `wrap` 后自动换行。

```tsx
<CodeBlock
  code={snippet}
  lineNumbers
  startLine={42}
  wrap
/>
```

### Diff 与高亮行

用 `children` 传入 `CodeBlockLine`，会代替 `code` 显示。`code` 仍是复制的内容，不传则没有复制按钮。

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

### 语法高亮

设置 `language` 后用 [Shiki](https://shiki.style) 高亮 `code`。Shiki 和对应语言在首次使用时才加载，加载完成前显示纯文本。

```tsx
<CodeBlock
  code={code}
  language="ts"
/>
```

支持 `bash`、`css`、`diff`、`go`、`html`、`java`、`javascript`、`json`、`jsx`、`markdown`、`python`、`sql`、`tsx`、`typescript`、`vue`、`yaml` 及常用别名（如 `js`、`ts`、`sh`、`yml`）。`ansi` 用于带颜色的终端输出。其他语言显示为纯文本。

组合子组件时使用 `CodeBlockHighlight`。需要给高亮后的行设置 `variant` 时，用 `useHighlightedCode` 取得每一行的节点：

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

### 限制高度

```tsx
<CodeBlock
  classNames={{ content: 'max-h-64' }}
  code={log}
/>
```

### 组合子组件

`size` 和 `variant` 只需设置在 `CodeBlockRoot` 上。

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

同时支持原生 `div` 元素的属性。`ref` 指向根元素。

| 属性              | 类型                                            | 默认值      | 说明                                                  |
| ----------------- | ----------------------------------------------- | ----------- | ----------------------------------------------------- |
| `code`            | `string`                                        | -           | 源文本，也是复制的内容                                |
| `children`        | `ReactNode`                                     | -           | 代替 `code` 显示的 `CodeBlockLine`                    |
| `title`           | `ReactNode`                                     | -           | 标题，过长时截断                                      |
| `actions`         | `ReactNode`                                     | -           | 复制按钮之前的其他操作按钮                            |
| `footer`          | `ReactNode`                                     | -           | 代码下方的内容                                        |
| `copyable`        | `boolean`                                       | `true`      | 是否显示复制按钮，需要有 `code`                       |
| `language`        | `string`                                        | -           | `code` 的语言，设置后启用语法高亮                     |
| `lineNumbers`     | `boolean`                                       | `false`     | 是否显示行号                                          |
| `startLine`       | `number`                                        | `1`         | 起始行号                                              |
| `wrap`            | `boolean`                                       | `false`     | 长行是否自动换行                                      |
| `variant`         | `'default' \| 'destructive'`                    | `'default'` | 外观，`destructive` 用于错误输出                      |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | 字号与内边距                                          |
| `className`       | `ClassValue`                                    | -           | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`      | `CodeBlockClassNames`                           | -           | 各插槽的 class                                        |
| `headerProps`     | `CodeBlockHeaderProps`                          | -           | 传给 `CodeBlockHeader` 的属性                         |
| `titleProps`      | `CodeBlockTitleProps`                           | -           | 传给 `CodeBlockTitle` 的属性                          |
| `actionsProps`    | `CodeBlockActionsProps`                         | -           | 传给 `CodeBlockActions` 的属性                        |
| `copyButtonProps` | `Partial<CodeBlockCopyButtonProps>`             | -           | 传给 `CodeBlockCopyButton` 的属性                     |
| `contentProps`    | `CodeBlockContentProps`                         | -           | 传给 `CodeBlockContent` 的属性                        |
| `footerProps`     | `CodeBlockFooterProps`                          | -           | 传给 `CodeBlockFooter` 的属性                         |

### CodeBlockCopyButton

支持 `Button` 的属性，`asChild` 和 `children` 除外。

| 属性          | 类型     | 默认值     | 说明                               |
| ------------- | -------- | ---------- | ---------------------------------- |
| `value`       | `string` | -          | 复制的文本，必填                   |
| `copyLabel`   | `string` | `'Copy'`   | 复制前的无障碍名称                 |
| `copiedLabel` | `string` | `'Copied'` | 复制后的无障碍名称，也会由读屏播报 |

### CodeBlockLine

| 属性      | 类型                                                 | 默认值      | 说明                                 |
| --------- | ---------------------------------------------------- | ----------- | ------------------------------------ |
| `variant` | `'default' \| 'added' \| 'removed' \| 'highlighted'` | `'default'` | `added`、`removed` 会显示 `+` 或 `−` |

### classNames 插槽

`root`、`header`、`title`、`actions`、`copyButton`、`content`、`footer`，分别对应同名子组件。

## 无障碍

- 代码区可聚焦，便于用键盘滚动。不需要时可设置 `contentProps={{ tabIndex: -1 }}`。
- 代码始终从左到右排列，头部跟随页面方向。
- 行号和 diff 标记不会随选区复制，支持替代文本的浏览器中读屏也不会读出行号。

## 注意事项

- 复制依赖 `navigator.clipboard`，只在 HTTPS 或 localhost 下可用，其他环境点击后没有反应。
- `titleProps`、`contentProps` 等属性中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 可通过 `ConfigProvider` 的 `codeBlock` 统一设置 `className`、`classNames`、`copyable`、`copyButtonProps`、`lineNumbers`、`size`、`variant` 和 `wrap`。
