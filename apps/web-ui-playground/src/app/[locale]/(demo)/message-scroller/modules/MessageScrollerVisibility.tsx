'use client';

import {
  HoverCard,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerRoot,
  MessageScrollerViewport,
  useMessageScroller,
  useMessageScrollerVisibility
} from '@skyroc/web-ui';
import { SCROLL_SCRIPT } from './chat-script';
import ChatRow from './ChatRow';
import DemoPanel from './DemoPanel';

const QUESTIONS = SCROLL_SCRIPT.filter(message => message.role === 'user');

const Outline = () => {
  const { scrollToMessage } = useMessageScroller();
  const { currentAnchorId } = useMessageScrollerVisibility();

  return (
    <HoverCard
      classNames={{ content: 'flex w-64 flex-col gap-1 p-1' }}
      closeDelay={100}
      contentProps={{ align: 'end' }}
      openDelay={0}
      trigger={
        <button
          aria-label="对话目录"
          className="focus-visible:ring-primary flex size-8 shrink-0 flex-col items-center justify-center gap-1 rounded-md outline-none focus-visible:ring-2"
          type="button"
        >
          {QUESTIONS.map(({ id }) => (
            <span
              className="bg-muted-foreground/40 data-current:bg-foreground h-0.5 w-4 rounded-full"
              data-current={id === currentAnchorId || undefined}
              key={id}
            />
          ))}
        </button>
      }
    >
      {QUESTIONS.map(({ id, text }) => (
        <button
          aria-current={id === currentAnchorId ? 'location' : undefined}
          className="hover:bg-accent focus-visible:bg-accent aria-current:bg-accent rounded-md px-2 py-1.5 text-start text-sm outline-none"
          key={id}
          type="button"
          onClick={() => scrollToMessage(id, { align: 'start', behavior: 'smooth' })}
        >
          <span className="line-clamp-1">{text}</span>
        </button>
      ))}
    </HoverCard>
  );
};

const MessageScrollerVisibility = () => {
  return (
    <MessageScrollerProvider scrollMargin={12}>
      <DemoPanel
        description="目录标记当前读到哪一轮，悬停可展开。"
        extra={<Outline />}
      >
        <MessageScrollerRoot>
          <MessageScrollerViewport aria-label="带目录的对话">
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

export default MessageScrollerVisibility;
