'use client';

import { Avatar, Bubble, ChatMessage } from '@skyroc/web-ui';

const ChatMessageHeaderFooterDemo = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <ChatMessage header="周宁">
        <Bubble variant="muted">日志我已经看过了。</Bubble>
      </ChatMessage>
      <ChatMessage
        align="end"
        avatar={<Avatar fallback="我" />}
        footer={
          <span>
            <span className="font-medium">已读</span> 昨天
          </span>
        }
      >
        <Bubble>把报告发给大家吧，需要帮忙就找我。</Bubble>
      </ChatMessage>
    </div>
  );
};

export default ChatMessageHeaderFooterDemo;
