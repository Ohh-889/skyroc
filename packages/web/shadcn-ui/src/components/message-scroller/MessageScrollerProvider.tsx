'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import type { MessageScrollerProviderProps } from './types';

const MessageScrollerProvider = (props: MessageScrollerProviderProps) => {
  return <MessageScroller.Provider {...props} />;
};

MessageScrollerProvider.displayName = 'MessageScrollerProvider';

export default MessageScrollerProvider;
