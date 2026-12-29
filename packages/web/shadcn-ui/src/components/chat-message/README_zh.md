# ChatMessage 对话消息

[English](./README.md) | 简体中文

负责一条对话消息的布局：头像、左右位置、页眉和页脚。消息本身由子元素提供，通常是 [`Bubble`](../bubble/README_zh.md)。使用 `tailwind-variants` 管理样式。

有两种用法：

- **`ChatMessage`**：消息写在 `children` 中，通过 `avatar`、`header`、`footer` 传入其他内容，适合大多数场景。
- **`ChatMessageRoot` / `ChatMessageAvatar` / `ChatMessageContent` / `ChatMessageHeader` / `ChatMessageFooter`**：需要完全控制结构时，自行组合各部分。

`ChatMessageGroup` 在两种用法中都可使用。需要可滚动的对话列表时，把每条消息放进 [`MessageScroller`](../message-scroller/README_zh.md)。

> `Message` 这个名字已用于消息提示 API（`message.success()`），因此本组件命名为 `ChatMessage`。

## 使用

```tsx
import { Avatar, Bubble, ChatMessage } from '@skyroc/web-ui';

const Demo = () => (
  <ChatMessage
    align="end"
    avatar={<Avatar fallback="我" />}
    footer="已读"
  >
    <Bubble>我马上过去</Bubble>
  </ChatMessage>
);
```

`align` 只需设置在消息上，内部的气泡和附件会跟随。

### 分组

```tsx
<ChatMessageGroup
  items={[
    { avatar: null, children: <Bubble variant="muted">你好！</Bubble>, key: '1' },
    { avatar: <Avatar fallback="林" />, children: <Bubble variant="muted">在吗？</Bubble>, key: '2' }
  ]}
/>
```

`avatar: null` 会保留空的头像列，让消息与其他条对齐；不传 `avatar` 则没有头像列。

### 组合使用

`align` 和 `size` 只需设置在 `ChatMessageRoot` 上。

```tsx
<ChatMessageRoot align="end">
  <ChatMessageAvatar>
    <Avatar fallback="我" />
  </ChatMessageAvatar>
  <ChatMessageContent>
    <Bubble>我马上过去</Bubble>
    <ChatMessageFooter>已读</ChatMessageFooter>
  </ChatMessageContent>
</ChatMessageRoot>
```

## API

### ChatMessage

同时支持原生 `div` 的属性。

| 属性                                                        | 类型                                            | 默认值    | 说明                                                     |
| ----------------------------------------------------------- | ----------------------------------------------- | --------- | -------------------------------------------------------- |
| `children`                                                  | `ReactNode`                                     | -         | 消息本体，如 `Bubble`、`Attachment`                      |
| `align`                                                     | `'start' \| 'end'`                              | `'start'` | 位于对话的哪一侧                                         |
| `size`                                                      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`    | 页眉、页脚的字号与头像列宽度                             |
| `avatar`                                                    | `ReactNode`                                     | -         | 头像；`null` 或 `false` 保留空列                         |
| `header`                                                    | `ReactNode`                                     | -         | 消息上方的内容，通常是发送者名称                         |
| `footer`                                                    | `ReactNode`                                     | -         | 消息下方的内容，如状态或操作按钮                         |
| `className`                                                 | `ClassValue`                                    | -         | 根元素 class，与 `classNames.root` 同时设置时取代后者    |
| `classNames`                                                | `ChatMessageClassNames`                         | -         | `root`、`avatar`、`content`、`header`、`footer` 的 class |
| `avatarProps`、`contentProps`、`headerProps`、`footerProps` | 各部分的属性                                    | -         | 传给对应的部分                                           |

### ChatMessageGroup

| 属性       | 类型                 | 默认值 | 说明                                                                      |
| ---------- | -------------------- | ------ | ------------------------------------------------------------------------- |
| `items`    | `ChatMessageProps[]` | -      | 要渲染的消息，每一项为一个 `ChatMessage` 的属性；列表会变化时请设置 `key` |
| `children` | `ReactNode`          | -      | `items` 之后的额外内容                                                    |

## 注意事项

- `size` 不会改变内部气泡和头像的尺寸，请分别设置，或用 `ConfigProvider` 统一设置。
- 页脚为单行文字或 `xs` 按钮时，头像与气泡底部对齐；页脚更高时头像会下移。
- 页脚中只有图标的按钮需要设置 `aria-label`。
