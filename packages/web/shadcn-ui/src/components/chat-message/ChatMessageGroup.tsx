import { cn } from '@skyroc/utils';
import { chatMessageVariants } from './chat-message-variants';
import ChatMessageUI from './ChatMessageUI';
import type { ChatMessageGroupProps } from './types';

const ChatMessageGroup = (props: ChatMessageGroupProps) => {
  const { children, className, items, ref, ...rest } = props;

  const { group } = chatMessageVariants();

  const mergedCls = cn(group(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="chat-message-group"
      ref={ref}
    >
      {items?.map(({ key, ...item }, index) => (
        <ChatMessageUI
          key={key ?? index}
          {...item}
        />
      ))}

      {children}
    </div>
  );
};

ChatMessageGroup.displayName = 'ChatMessageGroup';

export default ChatMessageGroup;
