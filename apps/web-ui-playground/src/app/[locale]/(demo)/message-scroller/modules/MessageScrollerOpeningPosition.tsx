'use client';

import { MessageScroller, Segment } from '@skyroc/web-ui';
import type { MessageScrollerDefaultScrollPosition, SegmentProps } from '@skyroc/web-ui';
import { useState } from 'react';
import { SCROLL_SCRIPT } from './chat-script';
import ChatRow from './ChatRow';
import DemoPanel from './DemoPanel';

const POSITIONS: SegmentProps['items'] = [
  { label: 'start', value: 'start' },
  { label: 'end', value: 'end' },
  { label: 'last-anchor', value: 'last-anchor' }
];

// The last reply is longer than the viewport, so `end` and `last-anchor` open at different places.
// 最后一条回复比可视区域长，这样 end 和 last-anchor 的位置才有区别
const MESSAGES = [
  ...SCROLL_SCRIPT.slice(0, 7),
  {
    ...SCROLL_SCRIPT[7],
    text: SCROLL_SCRIPT.filter(item => item.role === 'assistant')
      .map(item => item.text)
      .join('\n\n')
  }
];

const MessageScrollerOpeningPosition = () => {
  const [position, setPosition] = useState<MessageScrollerDefaultScrollPosition>('last-anchor');

  return (
    <DemoPanel
      description="选择打开历史对话时的初始位置。"
      footer={
        <Segment
          aria-label="初始位置"
          className="self-center"
          items={POSITIONS}
          value={position}
          onValueChange={value => setPosition(value as MessageScrollerDefaultScrollPosition)}
        />
      }
    >
      {/* The position is applied once, so remount to open the conversation again. */}
      {/* 初始位置只应用一次，通过 key 重新挂载来模拟重新打开 */}
      <MessageScroller
        buttonProps={{ 'aria-label': '回到最新消息' }}
        defaultScrollPosition={position}
        key={position}
        viewportProps={{ 'aria-label': '已保存的对话' }}
      >
        {MESSAGES.map(message => (
          <ChatRow
            key={message.id}
            message={message}
          />
        ))}
      </MessageScroller>
    </DemoPanel>
  );
};

export default MessageScrollerOpeningPosition;
