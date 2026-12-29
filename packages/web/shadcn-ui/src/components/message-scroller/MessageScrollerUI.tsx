import { forwardRef } from 'react';
import MessageScrollerButton from './MessageScrollerButton';
import MessageScrollerContent from './MessageScrollerContent';
import MessageScrollerProvider from './MessageScrollerProvider';
import MessageScrollerRoot from './MessageScrollerRoot';
import MessageScrollerViewport from './MessageScrollerViewport';
import type { MessageScrollerProps } from './types';

const MessageScrollerUI = forwardRef<HTMLDivElement, MessageScrollerProps>((props, ref) => {
  const {
    autoScroll,
    buttonProps,
    children,
    className,
    classNames,
    contentProps,
    defaultScrollPosition,
    scrollEdgeThreshold,
    scrollMargin,
    scrollPreviousItemPeek,
    showButton = true,
    size,
    viewportProps,
    ...rest
  } = props;

  return (
    <MessageScrollerProvider
      autoScroll={autoScroll}
      defaultScrollPosition={defaultScrollPosition}
      scrollEdgeThreshold={scrollEdgeThreshold}
      scrollMargin={scrollMargin}
      scrollPreviousItemPeek={scrollPreviousItemPeek}
    >
      <MessageScrollerRoot
        {...rest}
        className={className || classNames?.root}
        ref={ref}
      >
        <MessageScrollerViewport
          className={classNames?.viewport}
          {...viewportProps}
        >
          <MessageScrollerContent
            className={classNames?.content}
            size={size}
            {...contentProps}
          >
            {children}
          </MessageScrollerContent>
        </MessageScrollerViewport>

        {showButton ? (
          <MessageScrollerButton
            className={classNames?.button}
            size={size}
            {...buttonProps}
          />
        ) : null}
      </MessageScrollerRoot>
    </MessageScrollerProvider>
  );
});

MessageScrollerUI.displayName = 'MessageScrollerUI';

export default MessageScrollerUI;
