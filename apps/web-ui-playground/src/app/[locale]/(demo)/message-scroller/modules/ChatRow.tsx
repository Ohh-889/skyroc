'use client';

import { Bubble, ChatMessage, MessageScrollerItem } from '@skyroc/web-ui';
import type { MessageScrollerItemProps } from '@skyroc/web-ui';
import type { ScriptMessage } from './chat-script';

interface ChatRowProps extends Omit<MessageScrollerItemProps, 'children' | 'messageId'> {
  /** Message to display. 要展示的消息 */
  message: ScriptMessage;
}

const ChatRow = (props: ChatRowProps) => {
  const { message, ...rest } = props;

  const isUser = message.role === 'user';

  return (
    <MessageScrollerItem
      messageId={message.id}
      scrollAnchor={isUser}
      {...rest}
    >
      <ChatMessage align={isUser ? 'end' : 'start'}>
        <Bubble
          className="whitespace-pre-wrap"
          variant={isUser ? 'muted' : 'ghost'}
        >
          {message.text}
        </Bubble>
      </ChatMessage>
    </MessageScrollerItem>
  );
};

export default ChatRow;
