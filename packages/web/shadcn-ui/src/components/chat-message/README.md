# ChatMessage

English | [简体中文](./README_zh.md)

Lays out one message in a conversation: avatar, side, header and footer. The visible surface comes from its children, usually a [`Bubble`](../bubble/README.md). Styled with `tailwind-variants`.

There are two ways to use it:

- **`ChatMessage`**: pass the message as `children`, and `avatar`, `header` and `footer` as props. Use this in most cases.
- **`ChatMessageRoot` / `ChatMessageAvatar` / `ChatMessageContent` / `ChatMessageHeader` / `ChatMessageFooter`**: compose the parts yourself when you need full control over the markup.

`ChatMessageGroup` works with both. For a scrollable conversation, put each message in a [`MessageScroller`](../message-scroller/README.md).

> The name `Message` belongs to the toast API (`message.success()`), so this component is `ChatMessage`.

## Usage

```tsx
import { Avatar, Bubble, ChatMessage } from '@skyroc/web-ui';

const Demo = () => (
  <ChatMessage
    align="end"
    avatar={<Avatar fallback="Me" />}
    footer="Read"
  >
    <Bubble>On my way</Bubble>
  </ChatMessage>
);
```

Set `align` on the message only; bubbles and attachments inside follow it.

### Group

```tsx
<ChatMessageGroup
  items={[
    { avatar: null, children: <Bubble variant="muted">Hi!</Bubble>, key: '1' },
    { avatar: <Avatar fallback="A" />, children: <Bubble variant="muted">Are you there?</Bubble>, key: '2' }
  ]}
/>
```

`avatar: null` keeps an empty avatar column, so the message lines up with the others. Leave `avatar` out for no column.

### Composition

`align` and `size` only need to be set on `ChatMessageRoot`.

```tsx
<ChatMessageRoot align="end">
  <ChatMessageAvatar>
    <Avatar fallback="Me" />
  </ChatMessageAvatar>
  <ChatMessageContent>
    <Bubble>On my way</Bubble>
    <ChatMessageFooter>Read</ChatMessageFooter>
  </ChatMessageContent>
</ChatMessageRoot>
```

## API

### ChatMessage

Also accepts native `div` props.

| Prop                                                        | Type                                            | Default   | Description                                                    |
| ----------------------------------------------------------- | ----------------------------------------------- | --------- | -------------------------------------------------------------- |
| `children`                                                  | `ReactNode`                                     | -         | Message surface, such as `Bubble` or `Attachment`              |
| `align`                                                     | `'start' \| 'end'`                              | `'start'` | Side of the conversation                                       |
| `size`                                                      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`    | Header and footer font size, and avatar column width           |
| `avatar`                                                    | `ReactNode`                                     | -         | Avatar; `null` or `false` keeps an empty column                |
| `header`                                                    | `ReactNode`                                     | -         | Content above the message, usually the sender name             |
| `footer`                                                    | `ReactNode`                                     | -         | Content below the message, such as a status or actions         |
| `className`                                                 | `ClassValue`                                    | -         | Root class; replaces `classNames.root` when both are set       |
| `classNames`                                                | `ChatMessageClassNames`                         | -         | Classes for `root`, `avatar`, `content`, `header` and `footer` |
| `avatarProps`, `contentProps`, `headerProps`, `footerProps` | Props of each part                              | -         | Passed to the matching part                                    |

### ChatMessageGroup

| Prop       | Type                 | Default | Description                                                                              |
| ---------- | -------------------- | ------- | ---------------------------------------------------------------------------------------- |
| `items`    | `ChatMessageProps[]` | -       | Messages to render, each the props of one `ChatMessage`; set `key` when the list changes |
| `children` | `ReactNode`          | -       | Extra content after `items`                                                              |

## Notes

- `size` does not change the bubble or avatar inside. Set their `size` too, or set all of them with `ConfigProvider`.
- The avatar lines up with the bubble when the footer is one row of text or `xs` buttons. A taller footer moves the avatar down.
- Give icon-only buttons in the footer an `aria-label`.
