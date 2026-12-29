import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { chatMessageVariants } from './chat-message-variants';
import type { ChatMessageFooterProps } from './types';

const ChatMessageFooter = forwardRef<HTMLDivElement, ChatMessageFooterProps>((props, ref) => {
  const { className, ...rest } = props;

  const { footer } = chatMessageVariants();

  const mergedCls = cn(footer(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="chat-message-footer"
      ref={ref}
    />
  );
});

ChatMessageFooter.displayName = 'ChatMessageFooter';

export default ChatMessageFooter;
