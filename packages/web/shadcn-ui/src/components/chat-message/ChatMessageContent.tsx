import { cn } from '@skyroc/utils';
import { chatMessageVariants } from './chat-message-variants';
import type { ChatMessageContentProps } from './types';

const ChatMessageContent = (props: ChatMessageContentProps) => {
  const { className, ref, ...rest } = props;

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
};

ChatMessageContent.displayName = 'ChatMessageContent';

export default ChatMessageContent;
