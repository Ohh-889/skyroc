'use client';

import { Avatar, Bubble, BubbleGroup, ChatMessage } from '@skyroc/web-ui';

const ChatMessageBasic = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <ChatMessage
        align="end"
        avatar={<Avatar fallback="我" />}
      >
        <Bubble>我快速发个版。</Bubble>
      </ChatMessage>
      <ChatMessage avatar={<Avatar fallback="林" />}>
        <Bubble variant="muted">现在是周五下午 4:55。</Bubble>
      </ChatMessage>
      <ChatMessage
        align="end"
        avatar={<Avatar fallback="我" />}
        footer="已送达"
      >
        <Bubble>就改了一行。</Bubble>
      </ChatMessage>
      <ChatMessage avatar={<Avatar fallback="林" />}>
        <BubbleGroup>
          <Bubble variant="muted">每次都说只改了一行 😭</Bubble>
          <Bubble
            reactions={<span>👍</span>}
            reactionsProps={{ 'aria-label': '收到一个赞', role: 'img' }}
            variant="muted"
          >
            行吧，我来看看。
          </Bubble>
        </BubbleGroup>
      </ChatMessage>
      <p
        className="text-muted-foreground animate-pulse motion-reduce:animate-none"
        role="status"
      >
        <span className="font-medium">周宁</span> 正在输入…
      </p>
    </div>
  );
};

export default ChatMessageBasic;
