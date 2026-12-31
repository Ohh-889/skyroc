'use client';

import { Bubble, Button, ChatMessage, Divider, MessageScroller, MessageScrollerItem } from '@skyroc/web-ui';
import type { BubbleProps } from '@skyroc/web-ui';
import { useState } from 'react';
import DemoPanel from './DemoPanel';

interface GroupItem {
  /** Whether the item starts a turn. 是否为新一轮的开始 */
  anchor?: boolean;
  /** Stable id. 稳定的 id */
  id: string;
  /** Sender name; without it the item is an event. 发送者，缺省时为系统事件 */
  sender?: string;
  /** Message or event text. 消息或事件文本 */
  text: string;
  /** Bubble appearance. 气泡外观 */
  variant?: BubbleProps['variant'];
}

const CURRENT_USER = '我';

const ITEMS: GroupItem[] = [
  {
    id: 'g1',
    sender: CURRENT_USER,
    text: '@小助手 导出任务的耗时和队列长度一直同步上涨，帮我核对一下数据？',
    variant: 'muted'
  },
  {
    id: 'g2',
    sender: '小助手',
    text: '核对过了，趋势一致。大文件占用了大部分处理时间，后面的小任务只能排队。如果后端同事也确认，就可以按这个方向修复。',
    variant: 'ghost'
  },
  { anchor: true, id: 'g3', sender: CURRENT_USER, text: '那我把周宁拉进来。', variant: 'muted' },
  { anchor: true, id: 'g4', text: '周宁加入了群聊' },
  {
    id: 'g5',
    sender: '周宁',
    text: '看到了，确实是大文件的问题。我把它们拆到单独的队列，今天下午就能上线。',
    variant: 'tinted'
  }
];

const INITIAL_COUNT = 3;

const MessageScrollerGroupChat = () => {
  const [count, setCount] = useState(INITIAL_COUNT);

  return (
    <DemoPanel
      description="锚点不限于消息，成员加入的提示也可以开始新一轮。"
      resetDisabled={count === INITIAL_COUNT}
      footer={
        <Button
          disabled={count === ITEMS.length}
          variant="plain"
          onClick={() => setCount(count + 1)}
        >
          {count === INITIAL_COUNT ? '邀请周宁' : '以周宁的身份发送'}
        </Button>
      }
      onReset={() => setCount(INITIAL_COUNT)}
    >
      <MessageScroller
        buttonProps={{ 'aria-label': '回到最新消息' }}
        viewportProps={{ 'aria-label': '群聊' }}
      >
        {ITEMS.slice(0, count).map(({ anchor, id, sender, text, variant }) => (
          <MessageScrollerItem
            key={id}
            messageId={id}
            scrollAnchor={anchor}
          >
            {sender ? (
              <ChatMessage
                align={sender === CURRENT_USER ? 'end' : 'start'}
                header={sender === CURRENT_USER ? undefined : sender}
              >
                <Bubble variant={variant}>{text}</Bubble>
              </ChatMessage>
            ) : (
              <Divider
                className="my-3"
                size="sm"
              >
                {text}
              </Divider>
            )}
          </MessageScrollerItem>
        ))}
      </MessageScroller>
    </DemoPanel>
  );
};

export default MessageScrollerGroupChat;
