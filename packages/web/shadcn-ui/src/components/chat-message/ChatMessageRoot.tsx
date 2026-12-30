import { cn } from '@skyroc/utils';
import { chatMessageVariants } from './chat-message-variants';
import type { ChatMessageRootProps } from './types';

const ChatMessageRoot = (props: ChatMessageRootProps) => {
  const { align = 'start', className, ref, size, ...rest } = props;

  const { root } = chatMessageVariants({ size });

  const mergedCls = cn(root(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-align={align}
      data-slot="chat-message-root"
      ref={ref}
    />
  );
};

ChatMessageRoot.displayName = 'ChatMessageRoot';

export default ChatMessageRoot;
