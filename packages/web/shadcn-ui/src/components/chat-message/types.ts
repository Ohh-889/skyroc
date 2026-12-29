import type { ReactNode } from 'react';
import type { ClassValue, HTMLComponentProps } from '../../types/shared';
import type { ChatMessageSlots } from './chat-message-variants';

/** Side of the conversation a message sits on. */
export type ChatMessageAlign = 'end' | 'start';

/** Class names for different slots in the message component. */
export type ChatMessageClassNames = Partial<Record<Exclude<ChatMessageSlots, 'group'>, ClassValue>>;

/** Props for the message root component. The row that sets the side and size of the parts inside. */
export interface ChatMessageRootProps extends HTMLComponentProps<'div'> {
  /**
   * Side of the conversation the message sits on. Bubbles inside follow it.
   *
   * @default 'start'
   */
  align?: ChatMessageAlign;
}

/** Props for the message avatar component. Without children it keeps an empty column of the same width. */
export type ChatMessageAvatarProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/** Props for the message content component. Stacks the header, bubbles or attachments, and footer. */
export type ChatMessageContentProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/** Props for the message header component. A row above the message, usually the sender name. */
export type ChatMessageHeaderProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/** Props for the message footer component. A row below the message, such as a status or action buttons. */
export type ChatMessageFooterProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/**
 * Props for the main ChatMessage component. Lays out one message in a conversation, with an optional avatar, header and
 * footer. The visible surface comes from `children`, usually a `Bubble`.
 *
 * @example
 *   ```tsx
 *   <ChatMessage
 *     align="end"
 *     avatar={<Avatar fallback="Me" />}
 *     footer="Read"
 *   >
 *     <Bubble>Sounds good!</Bubble>
 *   </ChatMessage>;
 *   ```;
 */
export interface ChatMessageProps extends ChatMessageRootProps {
  /**
   * Avatar displayed beside the message. An empty value such as `null` or `false` keeps the column empty, to line up
   * with other messages of the same sender; leave it out for no column.
   */
  avatar?: ReactNode;
  /** Props for the message avatar component. */
  avatarProps?: ChatMessageAvatarProps;
  /** Class names for customizing different parts of the message. */
  classNames?: ChatMessageClassNames;
  /** Props for the message content component. */
  contentProps?: ChatMessageContentProps;
  /** Content displayed below the message, such as a status or action buttons. */
  footer?: ReactNode;
  /** Props for the message footer component. */
  footerProps?: ChatMessageFooterProps;
  /** Content displayed above the message, usually the sender name. */
  header?: ReactNode;
  /** Props for the message header component. */
  headerProps?: ChatMessageHeaderProps;
}

/**
 * Props for the message group component. Stacks consecutive messages, usually from the same sender.
 *
 * @example
 *   ```tsx
 *   <ChatMessageGroup
 *     items={[
 *       { avatar: null, children: <Bubble>Hi!</Bubble> },
 *       { avatar: <Avatar fallback="A" />, children: <Bubble>Are you there?</Bubble> }
 *     ]}
 *   />;
 *   ```;
 */
export interface ChatMessageGroupProps extends Omit<HTMLComponentProps<'div'>, 'size'> {
  /** Messages to render. Each entry is the props of one `ChatMessage`; set `key` when the list can change. */
  items?: ChatMessageProps[];
}
