'use client';

import { Avatar, Bubble, BubbleGroup, ChatMessage } from '@skyroc/web-ui';

const ChatMessageAvatarDemo = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <ChatMessage avatar={<Avatar fallback="林" />}>
        <Bubble variant="muted">安装依赖时构建失败了。</Bubble>
      </ChatMessage>
      <ChatMessage
        align="end"
        avatar={<Avatar fallback="我" />}
      >
        <Bubble>能把具体的报错发给我吗？</Bubble>
      </ChatMessage>
      <ChatMessage avatar={<Avatar fallback="林" />}>
        <BubbleGroup>
          <Bubble variant="muted">这是日志里的报错。</Bubble>
          <Bubble variant="muted">构建出了问题，依赖没有正确安装，请重新运行一次构建。</Bubble>
        </BubbleGroup>
      </ChatMessage>
    </div>
  );
};

export default ChatMessageAvatarDemo;
