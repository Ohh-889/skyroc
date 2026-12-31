'use client';

import {
  Button,
  DropdownMenu,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerRoot,
  MessageScrollerViewport,
  useMessageScroller
} from '@skyroc/web-ui';
import { SCROLL_SCRIPT } from './chat-script';
import ChatRow from './ChatRow';
import DemoPanel from './DemoPanel';

const QUESTIONS = SCROLL_SCRIPT.filter(message => message.role === 'user');

const JumpMenu = () => {
  const { scrollToMessage } = useMessageScroller();

  return (
    <DropdownMenu
      contentProps={{ align: 'end', className: 'w-64' }}
      items={QUESTIONS.map(({ id, text }) => ({
        label: <span className="line-clamp-1">{text}</span>,
        onSelect: () => scrollToMessage(id, { align: 'start', behavior: 'smooth' }),
        type: 'item' as const
      }))}
    >
      <Button
        className="shrink-0"
        size="sm"
        variant="plain"
      >
        跳转到…
      </Button>
    </DropdownMenu>
  );
};

const MessageScrollerCommands = () => {
  return (
    <MessageScrollerProvider>
      <DemoPanel
        description="在滚动区域之外控制对话的位置。"
        extra={<JumpMenu />}
      >
        <MessageScrollerRoot>
          <MessageScrollerViewport aria-label="可跳转的对话">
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

export default MessageScrollerCommands;
