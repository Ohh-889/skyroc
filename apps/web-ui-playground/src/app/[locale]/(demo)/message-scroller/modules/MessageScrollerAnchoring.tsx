'use client';

import { Button, Empty, MessageScroller, Segment } from '@skyroc/web-ui';
import type { SegmentProps } from '@skyroc/web-ui';
import { MessageCircleDashed } from 'lucide-react';
import { useState } from 'react';
import { SCROLL_SCRIPT } from './chat-script';
import ChatRow from './ChatRow';
import DemoPanel from './DemoPanel';

const ROLES: SegmentProps['items'] = [
  { label: '用户消息', value: 'user' },
  { label: '助手消息', value: 'assistant' }
];

const MessageScrollerAnchoring = () => {
  const [role, setRole] = useState('user');
  const [count, setCount] = useState(0);

  function handleRoleChange(value: string) {
    setRole(value);
    setCount(0);
  }

  return (
    <DemoPanel
      description="选择哪一方的消息作为锚点，再逐条添加消息。"
      resetDisabled={count === 0}
      footer={
        <div className="flex items-center justify-between gap-3">
          <Segment
            aria-label="锚点角色"
            items={ROLES}
            value={role}
            onValueChange={handleRoleChange}
          />
          <Button
            disabled={count === SCROLL_SCRIPT.length}
            onClick={() => setCount(count + 1)}
          >
            添加消息
          </Button>
        </div>
      }
      onReset={() => setCount(0)}
    >
      {count === 0 ? (
        <Empty
          className="h-full"
          description="添加第一条消息，看看锚点停在哪里"
          media={<MessageCircleDashed />}
          mediaVariant="icon"
          title="还没有消息"
        />
      ) : (
        <MessageScroller
          buttonProps={{ 'aria-label': '回到最新消息' }}
          viewportProps={{ 'aria-label': '锚点对话' }}
        >
          {SCROLL_SCRIPT.slice(0, count).map(message => (
            <ChatRow
              key={message.id}
              message={message}
              scrollAnchor={message.role === role}
            />
          ))}
        </MessageScroller>
      )}
    </DemoPanel>
  );
};

export default MessageScrollerAnchoring;
