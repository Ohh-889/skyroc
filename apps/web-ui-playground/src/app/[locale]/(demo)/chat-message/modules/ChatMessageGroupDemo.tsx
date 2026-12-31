'use client';

import { Avatar, Bubble, ChatMessage, ChatMessageGroup } from '@skyroc/web-ui';
import type { ChatMessageProps } from '@skyroc/web-ui';

// Earlier messages keep an empty avatar column so they line up with the last one.
// 前面的消息保留空头像列，与最后一条对齐
const MESSAGES: ChatMessageProps[] = [
  { avatar: null, children: <Bubble variant="muted">我看完原型了。</Bubble>, key: 'done' },
  { avatar: null, children: <Bubble variant="muted">筛选栏在窄屏下会换行。</Bubble>, key: 'filter' },
  {
    avatar: <Avatar fallback="林" />,
    children: <Bubble variant="muted">其他页面没有问题。</Bubble>,
    key: 'rest'
  }
];

const ChatMessageGroupDemo = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <ChatMessageGroup
        aria-label="林的反馈"
        items={MESSAGES}
        role="group"
      />
      <ChatMessage
        align="end"
        avatar={<Avatar fallback="我" />}
      >
        <Bubble>好，我来改筛选栏。</Bubble>
      </ChatMessage>
    </div>
  );
};

export default ChatMessageGroupDemo;
