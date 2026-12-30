'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import { cn } from '@skyroc/utils';
import { messageScrollerVariants } from './message-scroller-variants';
import type { MessageScrollerContentProps } from './types';

const MessageScrollerContent = (props: MessageScrollerContentProps) => {
  const { className, ref, size, ...rest } = props;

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
};

MessageScrollerContent.displayName = 'MessageScrollerContent';

export default MessageScrollerContent;
