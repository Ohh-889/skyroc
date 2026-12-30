'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import { cn } from '@skyroc/utils';
import { messageScrollerVariants } from './message-scroller-variants';
import type { MessageScrollerRootProps } from './types';

const MessageScrollerRoot = (props: MessageScrollerRootProps) => {
  const { className, ref, ...rest } = props;

  const { root } = messageScrollerVariants();

  const mergedCls = cn(root(), className);

  return (
    <MessageScroller.Root
      {...rest}
      className={mergedCls}
      data-slot="message-scroller-root"
      ref={ref}
    />
  );
};

MessageScrollerRoot.displayName = 'MessageScrollerRoot';

export default MessageScrollerRoot;
