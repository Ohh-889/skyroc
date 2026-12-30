'use client';

import { forwardRef } from 'react';
import ChatMessageGroupUI from '../../components/chat-message/ChatMessageGroup';
import type { ChatMessageGroupProps } from '../../components/chat-message/types';
import { useComponentConfig } from '../config-provider/context';

const ChatMessageGroup = forwardRef<HTMLDivElement, ChatMessageGroupProps>((props, ref) => {
  const { items, ...rest } = props;

  const config = useComponentConfig('chatMessage');

  // The base group renders ChatMessageUI, which does not read the global config, so merge it into each item here.
  // 底层循环渲染的是不读取全局配置的 ChatMessageUI，这里逐项合并
  const mergedItems = items?.map(item => ({ ...config, ...item }));

  return (
    <ChatMessageGroupUI
      {...rest}
      items={mergedItems}
      ref={ref}
    />
  );
});

ChatMessageGroup.displayName = 'ChatMessageGroup';

export default ChatMessageGroup;
