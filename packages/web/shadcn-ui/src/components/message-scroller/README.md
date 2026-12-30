# MessageScroller

English | [简体中文](./README_zh.md)

A scroll container for conversations. It opens at the latest message, follows streamed replies, keeps the reading position when older messages load, and can jump to any message. Built on `@shadcn/react/message-scroller`.

It only handles scrolling. Use it with [`ChatMessage`](../chat-message/README.md) and [`Bubble`](../bubble/README.md), or with any other content.

There are two ways to use it:

- **`MessageScroller`**: put `MessageScrollerItem` elements inside. Use this in most cases.
- **`MessageScrollerProvider` and the other parts**: compose them yourself when controls outside the scroll area need the hooks.

## Usage

```tsx
import { Bubble, ChatMessage, MessageScroller, MessageScrollerItem } from '@skyroc/web-ui';

const Chat = ({ messages }) => (
  <div className="h-96">
    <MessageScroller autoScroll>
      {messages.map(message => (
        <MessageScrollerItem
          key={message.id}
          messageId={message.id}
          scrollAnchor={message.role === 'user'}
        >
          <ChatMessage align={message.role === 'user' ? 'end' : 'start'}>
            <Bubble>{message.text}</Bubble>
          </ChatMessage>
        </MessageScrollerItem>
      ))}
    </MessageScroller>
  </div>
);
```

The parent needs a limited height. Every direct child should be a `MessageScrollerItem`, including dates and typing indicators.

Set `scrollAnchor` on the message that starts a turn, usually the one from the user. When it is added, it scrolls near the top to leave room for the reply. With `autoScroll`, the list then follows the reply until the reader scrolls away.

### Controls outside the list

```tsx
const Toolbar = () => {
  const { scrollToMessage } = useMessageScroller();

  return <Button onClick={() => scrollToMessage('m1', { align: 'start', behavior: 'smooth' })}>m1</Button>;
};

<MessageScrollerProvider>
  <Toolbar />
  <MessageScrollerRoot>
    <MessageScrollerViewport>
      <MessageScrollerContent>
        <MessageScrollerItem messageId="m1">…</MessageScrollerItem>
      </MessageScrollerContent>
    </MessageScrollerViewport>
    <MessageScrollerButton />
  </MessageScrollerRoot>
</MessageScrollerProvider>;
```

| Hook                           | Returns                                                   |
| ------------------------------ | --------------------------------------------------------- |
| `useMessageScroller`           | `scrollToMessage`, `scrollToStart` and `scrollToEnd`      |
| `useMessageScrollerScrollable` | `start` and `end`: whether there is more content that way |
| `useMessageScrollerVisibility` | `currentAnchorId` and `visibleMessageIds`                 |

The hooks only work inside `MessageScrollerProvider` or `MessageScroller`.

## API

### MessageScroller

Also accepts native `div` props. The first five props are also the props of `MessageScrollerProvider`.

| Prop                                           | Type                                            | Default | Description                                                     |
| ---------------------------------------------- | ----------------------------------------------- | ------- | --------------------------------------------------------------- |
| `autoScroll`                                   | `boolean`                                       | `false` | Follow new content while the reader is at the end               |
| `defaultScrollPosition`                        | `'start' \| 'end' \| 'last-anchor'`             | `'end'` | Where the list opens, applied once                              |
| `scrollPreviousItemPeek`                       | `number`                                        | `64`    | Visible part of the previous item above a new anchor, in pixels |
| `scrollMargin`                                 | `number`                                        | `0`     | Space kept at the edge when scrolling to a message, in pixels   |
| `scrollEdgeThreshold`                          | `number`                                        | `8`     | Distance that still counts as being at an edge, in pixels       |
| `size`                                         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Gap between items, and button size                              |
| `showButton`                                   | `boolean`                                       | `true`  | Show the button that returns to the latest message              |
| `className`                                    | `ClassValue`                                    | -       | Root class; replaces `classNames.root` when both are set        |
| `classNames`                                   | `MessageScrollerClassNames`                     | -       | Classes for `root`, `viewport`, `content` and `button`          |
| `viewportProps`, `contentProps`, `buttonProps` | Props of each part                              | -       | Passed to the matching part                                     |

### MessageScrollerItem

| Prop           | Type      | Default | Description                                                 |
| -------------- | --------- | ------- | ----------------------------------------------------------- |
| `messageId`    | `string`  | -       | Stable id, used to scroll to the item and keep its position |
| `scrollAnchor` | `boolean` | `false` | Start of a new turn; scrolls near the top when added        |

### MessageScrollerViewport

| Prop                      | Type      | Default | Description                                                        |
| ------------------------- | --------- | ------- | ------------------------------------------------------------------ |
| `preserveScrollOnPrepend` | `boolean` | `true`  | Keep the visible messages in place when older ones are added above |

### MessageScrollerButton

Also accepts `ButtonIcon` props.

| Prop        | Type               | Default    | Description       |
| ----------- | ------------------ | ---------- | ----------------- |
| `direction` | `'start' \| 'end'` | `'end'`    | Edge to scroll to |
| `behavior`  | `ScrollBehavior`   | `'smooth'` | Scroll behavior   |

## Notes

- `MessageScroller` uses the [`ScrollArea`](../scroll-area/README.md) scrollbar, shown on hover. Parts composed by hand use the native scrollbar.
- For RTL, set `dir="rtl"` or wrap it in the Radix `DirectionProvider`; otherwise it defaults to `ltr`.
- Requires React 19. `@shadcn/react` does not support React 18.
- Give every message a stable `messageId`; loading history depends on it.
- The default labels are in English. Set `aria-label` through `viewportProps` and `buttonProps` for other languages.
- While a reply is streaming, set `aria-busy` through `contentProps`.
