import { forwardRef } from 'react';
import ChatMessageAvatar from './ChatMessageAvatar';
import ChatMessageContent from './ChatMessageContent';
import ChatMessageFooter from './ChatMessageFooter';
import ChatMessageHeader from './ChatMessageHeader';
import ChatMessageRoot from './ChatMessageRoot';
import type { ChatMessageProps } from './types';

const ChatMessageUI = forwardRef<HTMLDivElement, ChatMessageProps>((props, ref) => {
  const {
    avatar,
    avatarProps,
    children,
    className,
    classNames,
    contentProps,
    footer,
    footerProps,
    header,
    headerProps,
    ...rest
  } = props;

  // Only undefined means no avatar column; null and false keep it empty for alignment.
  // 只有 undefined 表示没有头像列；null 和 false 会保留空列用于对齐
  const showAvatar = avatar !== undefined;

  return (
    <ChatMessageRoot
      {...rest}
      className={className || classNames?.root}
      ref={ref}
    >
      {showAvatar ? (
        <ChatMessageAvatar
          className={classNames?.avatar}
          {...avatarProps}
        >
          {avatar}
        </ChatMessageAvatar>
      ) : null}

      <ChatMessageContent
        className={classNames?.content}
        {...contentProps}
      >
        {header ? (
          <ChatMessageHeader
            className={classNames?.header}
            {...headerProps}
          >
            {header}
          </ChatMessageHeader>
        ) : null}

        {children}

        {footer ? (
          <ChatMessageFooter
            className={classNames?.footer}
            {...footerProps}
          >
            {footer}
          </ChatMessageFooter>
        ) : null}
      </ChatMessageContent>
    </ChatMessageRoot>
  );
});

ChatMessageUI.displayName = 'ChatMessageUI';

export default ChatMessageUI;
