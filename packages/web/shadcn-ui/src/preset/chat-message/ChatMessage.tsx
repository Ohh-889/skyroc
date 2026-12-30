'use client';

import { forwardRef } from 'react';
import ChatMessageUI from '../../components/chat-message/ChatMessageUI';
import type { ChatMessageProps } from '../../components/chat-message/types';
import { useComponentConfig } from '../config-provider/context';

const ChatMessage = forwardRef<HTMLDivElement, ChatMessageProps>((props, ref) => {
  const config = useComponentConfig('chatMessage');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <ChatMessageUI
      {...mergedProps}
      ref={ref}
    />
  );
});

ChatMessage.displayName = 'ChatMessage';

export default ChatMessage;
