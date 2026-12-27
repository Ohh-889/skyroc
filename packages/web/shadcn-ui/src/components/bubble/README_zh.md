# Bubble 气泡

[English](./README.md) | 简体中文

以消息气泡展示对话内容，支持多种外观、左右对齐、分组和表情回应。使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Bubble`**：内容写在 `children` 中，表情回应传给 `reactions`，适合大多数场景。
- **`BubbleRoot` / `BubbleContent` / `BubbleReactions`**：需要完全控制结构时，自行组合各部分。

`BubbleGroup` 在两种用法中都可使用。

## 使用

```tsx
import { BubbleGroup } from '@skyroc/web-ui';
import type { BubbleProps } from '@skyroc/web-ui';

const items: BubbleProps[] = [
  { children: '明天的评审几点开始？', variant: 'muted' },
  { align: 'end', children: '上午十点' }
];

const Demo = () => <BubbleGroup items={items} />;
```

`items` 的每一项都是一个 `Bubble` 的属性，由 `BubbleGroup` 循环渲染。列表会变化时，请为每一项设置 `key`。

`align` 设置在每一项上。单独使用 `Bubble` 时，父元素必须是纵向 flex 容器，`align` 才会生效。

### 外观

| `variant`     | 外观                                             |
| ------------- | ------------------------------------------------ |
| `default`     | 主色背景，通常用于当前用户（默认）               |
| `secondary`   | 次要色背景                                       |
| `muted`       | 弱化背景                                         |
| `tinted`      | 浅主色背景                                       |
| `outline`     | 带边框                                           |
| `ghost`       | 无边框、无背景、不限制宽度，适合助手回复或富文本 |
| `destructive` | 浅危险色背景，用于错误或失败                     |

除 `ghost` 外，气泡宽度随内容变化，最大为容器的 80%。

### 表情回应

```tsx
<Bubble
  reactions={
    <>
      <span>👍</span>
      <span>🔥</span>
    </>
  }
  reactionsProps={{ 'aria-label': '回应：赞、火', role: 'img' }}
  variant="muted"
>
  已经上线了
</Bubble>
```

用 `reactionsProps` 的 `side` 和 `align` 调整位置。回应会超出气泡边缘且不占空间，请在相邻气泡之间留出间距。

### 按钮和链接

设置 `contentProps={{ asChild: true }}` 后，气泡内容会渲染为子元素：

```tsx
<Bubble
  contentProps={{ asChild: true }}
  variant="outline"
>
  <button
    type="button"
    onClick={onReply}
  >
    忘记密码了
  </button>
</Bubble>
```

### 组合使用

`variant` 和 `align` 只需设置在 `BubbleRoot` 上。`size` 不会共享，需要分别传给 Content 和 Reactions。

```tsx
<BubbleRoot variant="tinted">
  <BubbleContent size="lg">收到</BubbleContent>
  <BubbleReactions size="lg">
    <span>👍</span>
  </BubbleReactions>
</BubbleRoot>
```

## API

### Bubble

同时支持原生 `div` 的属性。

| 属性             | 类型                                                                                       | 默认值      | 说明                                                  |
| ---------------- | ------------------------------------------------------------------------------------------ | ----------- | ----------------------------------------------------- |
| `children`       | `ReactNode`                                                                                | -           | 气泡内容                                              |
| `variant`        | `'default' \| 'secondary' \| 'muted' \| 'tinted' \| 'outline' \| 'ghost' \| 'destructive'` | `'default'` | 外观                                                  |
| `align`          | `'start' \| 'end'`                                                                         | `'start'`   | 位于对话的哪一侧                                      |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                            | `'md'`      | 字号、内边距与圆角                                    |
| `reactions`      | `ReactNode`                                                                                | -           | 表情回应或快捷操作按钮                                |
| `className`      | `ClassValue`                                                                               | -           | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`     | `BubbleClassNames`                                                                         | -           | `root`、`content`、`reactions` 的 class               |
| `contentProps`   | `BubbleContentProps`                                                                       | -           | 传给 `BubbleContent` 的属性                           |
| `reactionsProps` | `BubbleReactionsProps`                                                                     | -           | 传给 `BubbleReactions` 的属性                         |

### BubbleContent

| 属性      | 类型        | 默认值  | 说明                       |
| --------- | ----------- | ------- | -------------------------- |
| `asChild` | `boolean`   | `false` | 渲染为子元素，而不是 `div` |
| `size`    | `ThemeSize` | `'md'`  | 字号、内边距与圆角         |

### BubbleReactions

| 属性    | 类型                | 默认值     | 说明               |
| ------- | ------------------- | ---------- | ------------------ |
| `side`  | `'top' \| 'bottom'` | `'bottom'` | 位于气泡的哪条边   |
| `align` | `'start' \| 'end'`  | `'end'`    | 在气泡上的水平位置 |
| `size`  | `ThemeSize`         | `'md'`     | 字号与内边距       |

### BubbleGroup

| 属性       | 类型            | 默认值 | 说明                                                                 |
| ---------- | --------------- | ------ | -------------------------------------------------------------------- |
| `items`    | `BubbleProps[]` | -      | 要渲染的气泡，每一项为一个 `Bubble` 的属性；列表会变化时请设置 `key` |
| `children` | `ReactNode`     | -      | `items` 之后的额外内容                                               |

## 注意事项

- `contentProps`、`reactionsProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 内容的颜色由 `variant` 的 data 属性选择器设置，优先级高于普通 class。通过 `classNames.content` 改颜色时需加 `!`，例如 `bg-info!`。
- 不要只靠颜色传达含义，`destructive` 气泡的文本中应说明错误。
