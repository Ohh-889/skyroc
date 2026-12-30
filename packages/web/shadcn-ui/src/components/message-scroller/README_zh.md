# MessageScroller 消息滚动容器

[English](./README.md) | 简体中文

对话滚动容器。打开时位于最新消息，可跟随流式回复，加载更早的消息时保持阅读位置，并能跳转到任意消息。基于 `@shadcn/react/message-scroller`。

它只负责滚动，可以搭配 [`ChatMessage`](../chat-message/README_zh.md) 和 [`Bubble`](../bubble/README_zh.md)，也可以放其他任意内容。

有两种用法：

- **`MessageScroller`**：直接放入 `MessageScrollerItem`，适合大多数场景。
- **`MessageScrollerProvider` 与其他各部分**：滚动区域之外的控件需要使用 hooks 时，自行组合。

## 使用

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

父元素需要有确定的高度。每个直接子元素都应是 `MessageScrollerItem`，包括日期和输入提示。

在每轮对话的第一条消息（通常是用户消息）上设置 `scrollAnchor`，新增时它会滚动到靠近顶部的位置，为回复留出空间。开启 `autoScroll` 后，列表会继续跟随回复，直到用户滚动离开。

### 列表之外的控件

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

| Hook                           | 返回值                                            |
| ------------------------------ | ------------------------------------------------- |
| `useMessageScroller`           | `scrollToMessage`、`scrollToStart`、`scrollToEnd` |
| `useMessageScrollerScrollable` | `start`、`end`：该方向是否还有内容                |
| `useMessageScrollerVisibility` | `currentAnchorId`、`visibleMessageIds`            |

这些 hooks 只能在 `MessageScrollerProvider` 或 `MessageScroller` 内部使用。

## API

### MessageScroller

同时支持原生 `div` 的属性。前五个属性也是 `MessageScrollerProvider` 的属性。

| 属性                                           | 类型                                            | 默认值  | 说明                                                  |
| ---------------------------------------------- | ----------------------------------------------- | ------- | ----------------------------------------------------- |
| `autoScroll`                                   | `boolean`                                       | `false` | 位于底部时跟随新内容                                  |
| `defaultScrollPosition`                        | `'start' \| 'end' \| 'last-anchor'`             | `'end'` | 初始位置，只应用一次                                  |
| `scrollPreviousItemPeek`                       | `number`                                        | `64`    | 新锚点上方保留的上一条内容高度（像素）                |
| `scrollMargin`                                 | `number`                                        | `0`     | 滚动到某条消息时与边缘的距离（像素）                  |
| `scrollEdgeThreshold`                          | `number`                                        | `8`     | 视为到达边缘的距离（像素）                            |
| `size`                                         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | 每条之间的间距与按钮尺寸                              |
| `showButton`                                   | `boolean`                                       | `true`  | 显示返回最新消息的按钮                                |
| `className`                                    | `ClassValue`                                    | -       | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`                                   | `MessageScrollerClassNames`                     | -       | `root`、`viewport`、`content`、`button` 的 class      |
| `viewportProps`、`contentProps`、`buttonProps` | 各部分的属性                                    | -       | 传给对应的部分                                        |

### MessageScrollerItem

| 属性           | 类型      | 默认值  | 说明                                   |
| -------------- | --------- | ------- | -------------------------------------- |
| `messageId`    | `string`  | -       | 稳定的 id，用于定位和保持位置          |
| `scrollAnchor` | `boolean` | `false` | 新一轮对话的开始，新增时滚动到靠近顶部 |

### MessageScrollerViewport

| 属性                      | 类型      | 默认值 | 说明                                         |
| ------------------------- | --------- | ------ | -------------------------------------------- |
| `preserveScrollOnPrepend` | `boolean` | `true` | 上方加入更早的消息时，保持当前可见内容的位置 |

### MessageScrollerButton

同时支持 `ButtonIcon` 的属性。

| 属性        | 类型               | 默认值     | 说明         |
| ----------- | ------------------ | ---------- | ------------ |
| `direction` | `'start' \| 'end'` | `'end'`    | 滚动到哪一端 |
| `behavior`  | `ScrollBehavior`   | `'smooth'` | 滚动方式     |

## 注意事项

- `MessageScroller` 使用 [`ScrollArea`](../scroll-area/README_zh.md) 的滚动条，悬停时显示；自行组合各部分时使用浏览器原生滚动条。
- 使用 RTL 时，请设置 `dir="rtl"` 或在外层使用 Radix 的 `DirectionProvider`，否则默认为 `ltr`。
- 需要 React 19，`@shadcn/react` 不支持 React 18。
- 为每条消息设置稳定的 `messageId`，加载历史消息时依赖它保持位置。
- 默认的无障碍名称为英文，请通过 `viewportProps` 和 `buttonProps` 的 `aria-label` 设置中文名称。
- 流式回复期间，请通过 `contentProps` 设置 `aria-busy`。
