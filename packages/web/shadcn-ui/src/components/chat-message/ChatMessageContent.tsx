import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { chatMessageVariants } from './chat-message-variants';
import type { ChatMessageContentProps } from './types';

const ChatMessageContent = forwardRef<HTMLDivElement, ChatMessageContentProps>((props, ref) => {
  const { className, ...rest } = props;

  const { content } = chatMessageVariants();

  const mergedCls = cn(content(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="chat-message-content"
      ref={ref}
    />
  );
});

ChatMessageContent.displayName = 'ChatMessageContent';

export default ChatMessageContent;
