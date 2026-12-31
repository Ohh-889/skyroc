'use client';

import { Bubble, ButtonIcon, ChatMessage, Tooltip } from '@skyroc/web-ui';
import type { ButtonIconProps } from '@skyroc/web-ui';
import { Check, Copy, RefreshCw, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useEffect, useState } from 'react';

const ANSWER = '安装失败是工作区里的包引起的，重新构建那个包就可以了。';

interface MessageActionProps extends ButtonIconProps {
  /** Accessible name, also shown as a tooltip. 无障碍名称，同时作为提示文字 */
  label: string;
}

const MessageAction = (props: MessageActionProps) => {
  const { label, ...rest } = props;

  return (
    <Tooltip content={label}>
      <ButtonIcon
        aria-label={label}
        size="xs"
        {...rest}
      />
    </Tooltip>
  );
};

const ChatMessageActions = () => {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [sent, setSent] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(ANSWER);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function toggleFeedback(value: string) {
    setFeedback(feedback === value ? '' : value);
  }

  // Return to the copy state after a while.
  // 一段时间后恢复为可复制状态
  useEffect(() => {
    if (!copied) return undefined;

    const timer = setTimeout(() => setCopied(false), 2000);

    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <ChatMessage
        footer={
          <>
            <MessageAction
              label={copied ? '已复制' : '复制'}
              onClick={handleCopy}
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            </MessageAction>
            <MessageAction
              aria-pressed={feedback === 'like'}
              label="有帮助"
              onClick={() => toggleFeedback('like')}
            >
              <ThumbsUp className={feedback === 'like' ? 'size-3.5 fill-current' : 'size-3.5'} />
            </MessageAction>
            <MessageAction
              aria-pressed={feedback === 'dislike'}
              label="没有帮助"
              onClick={() => toggleFeedback('dislike')}
            >
              <ThumbsDown className={feedback === 'dislike' ? 'size-3.5 fill-current' : 'size-3.5'} />
            </MessageAction>
          </>
        }
      >
        <Bubble variant="muted">{ANSWER}</Bubble>
      </ChatMessage>
      <ChatMessage
        align="end"
        footer={
          sent ? (
            '已送达'
          ) : (
            <>
              <span className="text-destructive">发送失败</span>
              <MessageAction
                label="重试"
                onClick={() => setSent(true)}
              >
                <RefreshCw className="size-3.5" />
              </MessageAction>
            </>
          )
        }
      >
        <Bubble>好的，发我链接，我来看看。</Bubble>
      </ChatMessage>
    </div>
  );
};

export default ChatMessageActions;
