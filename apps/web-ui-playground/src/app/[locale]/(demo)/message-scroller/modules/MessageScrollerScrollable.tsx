'use client';

import {
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerRoot,
  MessageScrollerViewport,
  useMessageScrollerScrollable
} from '@skyroc/web-ui';
import { SCROLL_SCRIPT } from './chat-script';
import ChatRow from './ChatRow';
import DemoPanel from './DemoPanel';

function getStatus(start: boolean, end: boolean) {
  if (start && end) return '可以向上或向下滚动';
  if (end) return '已到顶部，只能向下滚动';
  if (start) return '已到底部，只能向上滚动';
  return '所有消息都在可视区域内';
}

const ScrollStatus = () => {
  const { end, start } = useMessageScrollerScrollable();

  return <p className="text-muted-foreground border-t pt-3 text-center">{getStatus(start, end)}</p>;
};

const MessageScrollerScrollable = () => {
  return (
    <MessageScrollerProvider defaultScrollPosition="start">
      <DemoPanel
        description="读取当前还能往哪个方向滚动。"
        footer={<ScrollStatus />}
      >
        <MessageScrollerRoot>
          <MessageScrollerViewport aria-label="显示滚动状态的对话">
            <MessageScrollerContent>
              {SCROLL_SCRIPT.map(message => (
                <ChatRow
                  key={message.id}
                  message={message}
                />
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton aria-label="回到最新消息" />
        </MessageScrollerRoot>
      </DemoPanel>
    </MessageScrollerProvider>
  );
};

export default MessageScrollerScrollable;
