import { cn } from '@skyroc/utils';
import { chatMessageVariants } from './chat-message-variants';
import type { ChatMessageAvatarProps } from './types';

const ChatMessageAvatar = (props: ChatMessageAvatarProps) => {
  const { className, ref, ...rest } = props;

  const { avatar } = chatMessageVariants();

  const mergedCls = cn(avatar(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="chat-message-avatar"
      ref={ref}
    />
  );
};

ChatMessageAvatar.displayName = 'ChatMessageAvatar';

export default ChatMessageAvatar;
