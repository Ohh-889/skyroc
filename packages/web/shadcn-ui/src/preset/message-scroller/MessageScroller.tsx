'use client';

import MessageScrollerUI from '../../components/message-scroller/MessageScrollerUI';
import type { MessageScrollerProps } from '../../components/message-scroller/types';
import { useComponentConfig } from '../config-provider/context';

const MessageScroller = (props: MessageScrollerProps) => {
  const config = useComponentConfig('messageScroller');

  const mergedProps = {
    ...config,
    ...props
  };

  return <MessageScrollerUI {...mergedProps} />;
};

MessageScroller.displayName = 'MessageScroller';

export default MessageScroller;
