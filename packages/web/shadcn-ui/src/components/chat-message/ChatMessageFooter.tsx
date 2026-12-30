import { cn } from '@skyroc/utils';
import { chatMessageVariants } from './chat-message-variants';
import type { ChatMessageFooterProps } from './types';

const ChatMessageFooter = (props: ChatMessageFooterProps) => {
  const { className, ref, ...rest } = props;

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
};

ChatMessageFooter.displayName = 'ChatMessageFooter';

export default ChatMessageFooter;
