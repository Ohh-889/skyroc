import { cn } from '@skyroc/utils';
import { chatMessageVariants } from './chat-message-variants';
import type { ChatMessageHeaderProps } from './types';

const ChatMessageHeader = (props: ChatMessageHeaderProps) => {
  const { className, ref, ...rest } = props;

  const { header } = chatMessageVariants();

  const mergedCls = cn(header(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="chat-message-header"
      ref={ref}
    />
  );
};

ChatMessageHeader.displayName = 'ChatMessageHeader';

export default ChatMessageHeader;
