'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import { cn } from '@skyroc/utils';
import { messageScrollerVariants } from './message-scroller-variants';
import type { MessageScrollerItemProps } from './types';

const MessageScrollerItem = (props: MessageScrollerItemProps) => {
  const { className, ref, ...rest } = props;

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
};

MessageScrollerItem.displayName = 'MessageScrollerItem';

export default MessageScrollerItem;
