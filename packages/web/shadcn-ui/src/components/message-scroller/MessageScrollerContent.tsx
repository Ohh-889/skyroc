'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { messageScrollerVariants } from './message-scroller-variants';
import type { MessageScrollerContentProps } from './types';

const MessageScrollerContent = forwardRef<HTMLDivElement, MessageScrollerContentProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { content } = messageScrollerVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <MessageScroller.Content
      {...rest}
      className={mergedCls}
      data-slot="message-scroller-content"
      ref={ref}
    />
  );
});

MessageScrollerContent.displayName = 'MessageScrollerContent';

export default MessageScrollerContent;
