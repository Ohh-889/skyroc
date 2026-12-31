'use client';

import { Avatar, Bubble, ChatMessage, ConfigProvider } from '@skyroc/web-ui';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const ChatMessageSize = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      {SIZES.map(size => (
        // ConfigProvider sets the message, bubble and avatar size together.
        // 通过 ConfigProvider 统一设置消息、气泡和头像的尺寸
        <ConfigProvider
          key={size}
          size={size}
        >
          <ChatMessage
            avatar={<Avatar fallback="林" />}
            footer="已读"
            header="林"
          >
            <Bubble variant="tinted">{size} · 收到邀请</Bubble>
          </ChatMessage>
        </ConfigProvider>
      ))}
    </div>
  );
};

export default ChatMessageSize;
