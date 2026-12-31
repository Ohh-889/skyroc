'use client';

import { ButtonIcon } from '@skyroc/web-ui';
import { ArrowUp } from 'lucide-react';
import type { ReactNode } from 'react';

interface ChatComposerProps {
  /** Extra controls beside the send button. 发送按钮旁的其他操作 */
  children?: ReactNode;
  /** Whether a reply is streaming. 是否正在回复 */
  isBusy: boolean;
  /** Sends the next message. 发送下一条消息 */
  onSend: () => void;
  /** Text of the next message, if any. 下一条要发送的文本 */
  text?: string;
}

const ChatComposer = (props: ChatComposerProps) => {
  const { children, isBusy, onSend, text } = props;

  const placeholder = isBusy ? '正在回复…' : '没有更多消息了，可以重置对话。';

  return (
    <div className="flex flex-col gap-2 rounded-lg border p-3">
      <p className={text ? 'line-clamp-2 min-h-10' : 'text-muted-foreground min-h-10'}>{text ?? placeholder}</p>
      <div className="flex items-center justify-between gap-3">
        {children}
        <ButtonIcon
          aria-label="发送"
          className="ms-auto"
          color="primary"
          disabled={!text}
          variant="solid"
          onClick={onSend}
        >
          <ArrowUp className="size-4" />
        </ButtonIcon>
      </div>
    </div>
  );
};

export default ChatComposer;
