import type {
  MessageScrollerDefaultScrollPosition,
  MessageScrollerScrollAlign,
  MessageScrollerScrollOptions,
  MessageScrollerScrollable,
  MessageScrollerVisibilityState
} from '@shadcn/react/message-scroller';
import type { ReactNode } from 'react';
import type { ClassValue, HTMLComponentProps } from '../../types/shared';
import type { ButtonIconProps } from '../button';
import type { MessageScrollerSlots } from './message-scroller-variants';

/** Class names for different slots in the message scroller component. */
export type MessageScrollerClassNames = Partial<Record<Exclude<MessageScrollerSlots, 'item'>, ClassValue>>;

/** Props for the message scroller provider component. Owns the scroll state and behavior; renders no element. */
export interface MessageScrollerProviderProps {
  /**
   * Follow new content while the reader is at the end. Scrolling away stops it until the reader returns.
   *
   * @default false
   */
  autoScroll?: boolean;
  /** Content that can use the message scroller parts and hooks. */
  children?: ReactNode;
  /**
   * Where the list opens, applied once. `last-anchor` shows the last item with `scrollAnchor`.
   *
   * @default 'end'
   */
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition;
  /**
   * Distance from an edge that still counts as being at that edge, in pixels.
   *
   * @default 8
   */
  scrollEdgeThreshold?: number;
  /**
   * Space kept at the aligned edge when scrolling to a message, in pixels.
   *
   * @default 0
   */
  scrollMargin?: number;
  /**
   * How much of the previous item stays visible above a new anchor, in pixels.
   *
   * @default 64
   */
  scrollPreviousItemPeek?: number;
}

/** Props for the message scroller root component. The frame; it fills its parent, which needs a limited height. */
export type MessageScrollerRootProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/** Props for the message scroller viewport component. The scrollable element. */
export interface MessageScrollerViewportProps extends Omit<HTMLComponentProps<'div'>, 'size'> {
  /**
   * Keep the visible messages in place when older ones are added above. Items need a `messageId`.
   *
   * @default true
   */
  preserveScrollOnPrepend?: boolean;
}

/** Props for the message scroller content component. The `log` region; every child should be a `MessageScrollerItem`. */
export interface MessageScrollerContentProps extends HTMLComponentProps<'div'> {
  /** Class name for the spacer that makes room below a new anchor. */
  spacerClassName?: string;
}

/** Props for the message scroller item component. One row, such as a message, a date or a typing indicator. */
export interface MessageScrollerItemProps extends Omit<HTMLComponentProps<'div'>, 'size'> {
  /** Stable id, used to scroll to the item, track its visibility and keep its position. */
  messageId?: string;
  /**
   * Start of a new turn, usually a message from the user. When added, it scrolls near the top to leave room for the
   * reply.
   *
   * @default false
   */
  scrollAnchor?: boolean;
}

/** Props for the message scroller button component. Hidden while there is nothing to scroll to. */
export interface MessageScrollerButtonProps extends Omit<ButtonIconProps, 'asChild'> {
  /**
   * Scroll behavior when clicked.
   *
   * @default 'smooth'
   */
  behavior?: ScrollBehavior;
  /**
   * Edge to scroll to.
   *
   * @default 'end'
   */
  direction?: 'end' | 'start';
}

/**
 * Props for the main MessageScroller component. A scroll container for conversations, with a button that returns to the
 * latest message.
 *
 * @example
 *   ```tsx
 *   <MessageScroller autoScroll>
 *     {messages.map(message => (
 *       <MessageScrollerItem
 *         key={message.id}
 *         messageId={message.id}
 *         scrollAnchor={message.role === 'user'}
 *       >
 *         <Message>
 *           <Bubble>{message.text}</Bubble>
 *         </Message>
 *       </MessageScrollerItem>
 *     ))}
 *   </MessageScroller>;
 *   ```;
 */
export interface MessageScrollerProps
  extends
    MessageScrollerRootProps,
    Omit<MessageScrollerProviderProps, 'children'>,
    Pick<MessageScrollerContentProps, 'size'> {
  /** Props for the message scroller button component. */
  buttonProps?: MessageScrollerButtonProps;
  /** Class names for customizing different parts of the message scroller. */
  classNames?: MessageScrollerClassNames;
  /** Props for the message scroller content component. */
  contentProps?: MessageScrollerContentProps;
  /**
   * Show the button that scrolls to the latest message.
   *
   * @default true
   */
  showButton?: boolean;
  /** Props for the message scroller viewport component. */
  viewportProps?: MessageScrollerViewportProps;
}

export type {
  MessageScrollerDefaultScrollPosition,
  MessageScrollerScrollable,
  MessageScrollerScrollAlign,
  MessageScrollerScrollOptions,
  MessageScrollerVisibilityState
};
