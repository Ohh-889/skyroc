'use client';

import { Empty, MessageScroller } from '@skyroc/web-ui';
import { MessageCircleDashed } from 'lucide-react';
import { SCROLL_SCRIPT } from './chat-script';
import ChatComposer from './ChatComposer';
import ChatRow from './ChatRow';
import DemoPanel from './DemoPanel';
import { useScriptedChat } from './use-scripted-chat';

const MessageScrollerStreaming = () => {
  const { isBusy, messages, next, reset, send } = useScriptedChat(SCROLL_SCRIPT);

  return (
    <DemoPanel
      description="开启 autoScroll，视图跟随最新内容；向上滚动即停止。"
      resetDisabled={isBusy || messages.length === 0}
      footer={
        <ChatComposer
          isBusy={isBusy}
          text={next?.text}
          onSend={send}
        />
      }
      onReset={reset}
    >
      {messages.length === 0 ? (
        <Empty
          className="h-full"
          description="点击发送按钮开始对话"
          media={<MessageCircleDashed />}
          mediaVariant="icon"
          title="还没有消息"
        />
      ) : (
        <MessageScroller
          autoScroll
          buttonProps={{ 'aria-label': '回到最新消息' }}
          contentProps={{ 'aria-busy': isBusy }}
          viewportProps={{ 'aria-label': '流式对话' }}
        >
          {messages.map(message => (
            <ChatRow
              key={message.id}
              message={message}
            />
          ))}
        </MessageScroller>
      )}
    </DemoPanel>
  );
};

export default MessageScrollerStreaming;
