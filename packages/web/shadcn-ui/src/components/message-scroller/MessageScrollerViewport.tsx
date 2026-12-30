'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import { cn } from '@skyroc/utils';
import { messageScrollerVariants } from './message-scroller-variants';
import type { MessageScrollerViewportProps } from './types';

const MessageScrollerViewport = (props: MessageScrollerViewportProps) => {
  const { className, ref, ...rest } = props;

  const { viewport } = messageScrollerVariants();

  const mergedCls = cn(viewport(), className);

  return (
    <MessageScroller.Viewport
      {...rest}
      className={mergedCls}
      data-slot="message-scroller-viewport"
      ref={ref}
    />
  );
};

MessageScrollerViewport.displayName = 'MessageScrollerViewport';

export default MessageScrollerViewport;
