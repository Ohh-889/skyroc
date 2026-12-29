'use client';

import { MessageScroller } from '@shadcn/react/message-scroller';
import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { messageScrollerVariants } from './message-scroller-variants';
import type { MessageScrollerRootProps } from './types';

const MessageScrollerRoot = forwardRef<HTMLDivElement, MessageScrollerRootProps>((props, ref) => {
  const { className, ...rest } = props;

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
});

MessageScrollerRoot.displayName = 'MessageScrollerRoot';

export default MessageScrollerRoot;
