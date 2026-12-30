'use client';

import ChatMessageUI from '../../components/chat-message/ChatMessageUI';
import type { ChatMessageProps } from '../../components/chat-message/types';
import { useComponentConfig } from '../config-provider/context';

const ChatMessage = (props: ChatMessageProps) => {
  const config = useComponentConfig('chatMessage');

  const mergedProps = {
    ...config,
    ...props
  };

  return <ChatMessageUI {...mergedProps} />;
};

ChatMessage.displayName = 'ChatMessage';

export default ChatMessage;
