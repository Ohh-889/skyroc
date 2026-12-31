'use client';

import { Button, Divider, MessageScroller, MessageScrollerItem, toast } from '@skyroc/web-ui';
import { useState } from 'react';
import { SCROLL_SCRIPT } from './chat-script';
import ChatRow from './ChatRow';
import DemoPanel from './DemoPanel';

const INITIAL_COUNT = 4;

const MessageScrollerLoadHistory = () => {
  const [count, setCount] = useState(INITIAL_COUNT);
  const [resetKey, setResetKey] = useState(0);

  const hasMore = count < SCROLL_SCRIPT.length;

  function handleLoad() {
    setCount(SCROLL_SCRIPT.length);
    toast('历史消息已加载', { description: '向上滚动查看更早的消息。' });
  }

  function handleReset() {
    setCount(INITIAL_COUNT);
    setResetKey(resetKey + 1);
  }

  return (
    <DemoPanel
      description="在上方加入更早的消息时，当前阅读位置不变。"
      resetDisabled={hasMore}
      footer={
        <Button
          disabled={!hasMore}
          variant="plain"
          onClick={handleLoad}
        >
          {hasMore ? '加载历史消息' : '历史消息已全部加载'}
        </Button>
      }
      onReset={handleReset}
    >
      <MessageScroller
        buttonProps={{ 'aria-label': '回到最新消息' }}
        key={resetKey}
        viewportProps={{ 'aria-label': '历史消息' }}
      >
        {SCROLL_SCRIPT.slice(-count).map(message => (
          <ChatRow
            key={message.id}
            message={message}
            scrollAnchor={false}
          />
        ))}
        <MessageScrollerItem>
          <Divider
            className="my-3"
            size="sm"
          >
            对话已结束
          </Divider>
        </MessageScrollerItem>
      </MessageScroller>
    </DemoPanel>
  );
};

export default MessageScrollerLoadHistory;
