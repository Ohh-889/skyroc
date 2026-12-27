import type { ReactNode } from 'react';
import type { ClassValue, HTMLComponentProps } from '../../types/shared';
import type { BubbleReactionsAlign, BubbleReactionsSide, BubbleSlots } from './bubble-variants';

/** Visual treatment of a bubble. */
export type BubbleVariant = 'default' | 'destructive' | 'ghost' | 'muted' | 'outline' | 'secondary' | 'tinted';

/** Side of the conversation a bubble sits on. */
export type BubbleAlign = 'end' | 'start';

/** Class names for different slots in the bubble component. */
export type BubbleClassNames = Partial<Record<Exclude<BubbleSlots, 'group'>, ClassValue>>;

/** Props for the bubble root component. Positions the bubble and shares its variant with the content inside. */
export interface BubbleRootProps extends Omit<HTMLComponentProps<'div'>, 'size'> {
  /**
   * Side of the conversation the bubble sits on. The parent must be a flex column, such as `BubbleGroup`.
   *
   * @default 'start'
   */
  align?: BubbleAlign;
  /**
   * Visual treatment. `ghost` removes the frame and the width limit, for assistant text or rich content.
   *
   * @default 'default'
   */
  variant?: BubbleVariant;
}

/** Props for the bubble content component. The surface that holds the message. */
export interface BubbleContentProps extends HTMLComponentProps<'div'> {
  /** Render as the child element instead of a `div`, such as a `button` or a link. */
  asChild?: boolean;
}

/** Props for the bubble reactions component. A row of reactions overlapping the edge of the bubble. */
export interface BubbleReactionsProps extends HTMLComponentProps<'div'> {
  /**
   * Horizontal position of the reactions on the bubble.
   *
   * @default 'end'
   */
  align?: BubbleReactionsAlign;
  /**
   * Edge of the bubble the reactions overlap.
   *
   * @default 'bottom'
   */
  side?: BubbleReactionsSide;
}

/**
 * Props for the main Bubble component. Shows conversational content in a message bubble, with optional reactions.
 *
 * @example
 *   ```tsx
 *   <Bubble
 *     align="end"
 *     reactions={<span>👍</span>}
 *   >
 *     Sounds good!
 *   </Bubble>;
 *   ```;
 */
export interface BubbleProps extends BubbleRootProps, Pick<BubbleContentProps, 'size'> {
  /** Class names for customizing different parts of the bubble. */
  classNames?: BubbleClassNames;
  /** Props for the bubble content component. */
  contentProps?: BubbleContentProps;
  /** Reactions or quick action buttons displayed on the edge of the bubble. */
  reactions?: ReactNode;
  /** Props for the bubble reactions component. */
  reactionsProps?: BubbleReactionsProps;
}

/**
 * Props for the bubble group component. Stacks consecutive bubbles, usually from the same sender.
 *
 * @example
 *   ```tsx
 *   <BubbleGroup items={[{ children: 'Hi!' }, { children: 'Are you there?' }]} />;
 *   ```;
 */
export interface BubbleGroupProps extends Omit<HTMLComponentProps<'div'>, 'size'> {
  /** Bubbles to render. Each entry is the props of one `Bubble`; set `key` when the list can change. */
  items?: BubbleProps[];
}

export type { BubbleReactionsAlign, BubbleReactionsSide };
