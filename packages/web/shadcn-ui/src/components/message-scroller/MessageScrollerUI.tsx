import { Content } from 'radix-ui/scroll-area';
import { ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from '../scroll-area';
import MessageScrollerButton from './MessageScrollerButton';
import MessageScrollerContent from './MessageScrollerContent';
import MessageScrollerProvider from './MessageScrollerProvider';
import MessageScrollerRoot from './MessageScrollerRoot';
import MessageScrollerViewport from './MessageScrollerViewport';
import type { MessageScrollerProps } from './types';

const MessageScrollerUI = (props: MessageScrollerProps) => {
  const {
    autoScroll,
    buttonProps,
    children,
    className,
    classNames,
    contentProps,
    defaultScrollPosition,
    dir,
    ref,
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
      {/* asChild merges both roots and both viewports, so there is a single scroll container.
          通过 asChild 合并两套 root 和 viewport，保证只有一个滚动容器 */}
      <ScrollAreaRoot
        asChild
        dir={dir as 'ltr' | 'rtl' | undefined}
      >
        <MessageScrollerRoot
          {...rest}
          className={className || classNames?.root}
          ref={ref}
        >
          <ScrollAreaViewport
            asChild
            disableImplicitContentElement
            className="[scrollbar-gutter:auto] [scrollbar-width:none]"
          >
            <MessageScrollerViewport
              className={classNames?.viewport}
              {...viewportProps}
            >
              {/* Radix defaults to role="presentation" and display: table, which would silence new messages and let long
                  lines widen the list.
                  Radix 默认的 role="presentation" 会让新消息不再播报，display: table 会让长内容撑宽列表 */}
              <Content
                asChild
                role="log"
                style={{ display: 'flex' }}
              >
                <MessageScrollerContent
                  className={classNames?.content}
                  size={size}
                  {...contentProps}
                >
                  {children}
                </MessageScrollerContent>
              </Content>
            </MessageScrollerViewport>
          </ScrollAreaViewport>

          <ScrollAreaScrollbar size="sm">
            <ScrollAreaThumb />
          </ScrollAreaScrollbar>

          {showButton ? (
            <MessageScrollerButton
              className={classNames?.button}
              size={size}
              {...buttonProps}
            />
          ) : null}
        </MessageScrollerRoot>
      </ScrollAreaRoot>
    </MessageScrollerProvider>
  );
};

MessageScrollerUI.displayName = 'MessageScrollerUI';

export default MessageScrollerUI;
