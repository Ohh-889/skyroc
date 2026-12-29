'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { messageScrollerVariants } from './message-scroller-variants';
import type { MessageScrollerViewportProps } from './types';

const MessageScrollerViewport = forwardRef<HTMLDivElement, MessageScrollerViewportProps>((props, ref) => {
  const { className, ...rest } = props;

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
});

MessageScrollerViewport.displayName = 'MessageScrollerViewport';

export default MessageScrollerViewport;
