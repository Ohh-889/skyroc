'use client';

import { MessageScroller, Slider } from '@skyroc/web-ui';
import { useState } from 'react';
import { SCROLL_SCRIPT } from './chat-script';
import ChatComposer from './ChatComposer';
import ChatRow from './ChatRow';
import DemoPanel from './DemoPanel';
import { useScriptedChat } from './use-scripted-chat';

const DEFAULT_PEEK = 64;

const MessageScrollerPreviousContext = () => {
  const [peek, setPeek] = useState(DEFAULT_PEEK);

  const { isBusy, messages, next, reset, send } = useScriptedChat(SCROLL_SCRIPT, 2);

  function handleReset() {
    setPeek(DEFAULT_PEEK);
    reset();
  }

  return (
    <DemoPanel
      description="调整上一条内容保留的高度，再发送消息。"
      resetDisabled={isBusy}
      footer={
        <ChatComposer
          isBusy={isBusy}
          text={next?.text}
          onSend={send}
        >
          <Slider
            className="max-w-40"
            disabled={isBusy}
            max={160}
            min={0}
            step={8}
            thumbProps={{ 'aria-label': '保留高度' }}
            value={[peek]}
            onValueChange={value => setPeek(value[0])}
          />
          <span className="text-muted-foreground text-xs tabular-nums">{peek}px</span>
        </ChatComposer>
      }
      onReset={handleReset}
    >
      <MessageScroller
        buttonProps={{ 'aria-label': '回到最新消息' }}
        contentProps={{ 'aria-busy': isBusy }}
        scrollPreviousItemPeek={peek}
        viewportProps={{ 'aria-label': '保留上文的对话' }}
      >
        {messages.map(message => (
          <ChatRow
            key={message.id}
            message={message}
          />
        ))}
      </MessageScroller>
    </DemoPanel>
  );
};

export default MessageScrollerPreviousContext;
