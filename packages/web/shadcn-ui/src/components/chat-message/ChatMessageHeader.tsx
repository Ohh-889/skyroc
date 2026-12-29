import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { chatMessageVariants } from './chat-message-variants';
import type { ChatMessageHeaderProps } from './types';

const ChatMessageHeader = forwardRef<HTMLDivElement, ChatMessageHeaderProps>((props, ref) => {
  const { className, ...rest } = props;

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
});

ChatMessageHeader.displayName = 'ChatMessageHeader';

export default ChatMessageHeader;
