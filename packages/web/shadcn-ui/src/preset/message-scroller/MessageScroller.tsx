'use client';

import { forwardRef } from 'react';
import MessageScrollerUI from '../../components/message-scroller/MessageScrollerUI';
import type { MessageScrollerProps } from '../../components/message-scroller/types';
import { useComponentConfig } from '../config-provider/context';

const MessageScroller = forwardRef<HTMLDivElement, MessageScrollerProps>((props, ref) => {
  const config = useComponentConfig('messageScroller');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <MessageScrollerUI
      {...mergedProps}
      ref={ref}
    />
  );
});

MessageScroller.displayName = 'MessageScroller';

export default MessageScroller;
