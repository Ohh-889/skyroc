'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { messageScrollerVariants } from './message-scroller-variants';
import type { MessageScrollerItemProps } from './types';

const MessageScrollerItem = forwardRef<HTMLDivElement, MessageScrollerItemProps>((props, ref) => {
  const { className, ...rest } = props;

  const { item } = messageScrollerVariants();

  const mergedCls = cn(item(), className);

  return (
    <MessageScroller.Item
      {...rest}
      className={mergedCls}
      data-slot="message-scroller-item"
      ref={ref}
    />
  );
});

MessageScrollerItem.displayName = 'MessageScrollerItem';

export default MessageScrollerItem;
