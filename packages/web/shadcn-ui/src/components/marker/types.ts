import type { ReactNode } from 'react';
import type { ClassValue, HTMLComponentProps } from '../../types/shared';
import type { MarkerSlots, MarkerVariant } from './marker-variants';

/** Class names for different slots in the marker component. */
export type MarkerClassNames = Partial<Record<MarkerSlots, ClassValue>>;

/** Props for the marker root component. The row that lays out the icon and content. */
export interface MarkerRootProps extends HTMLComponentProps<'div'> {
  /** Render as the child element instead of a `div`, such as a `button` or a link. */
  asChild?: boolean;
  /**
   * Layout of the marker. `separator` centers the content between two lines; `border` adds a line below the row.
   *
   * @default 'default'
   */
  variant?: MarkerVariant;
}

/** Props for the marker icon component. Decorative, so it is hidden from assistive technology. */
export type MarkerIconProps = Omit<HTMLComponentProps<'span'>, 'size'>;

/** Props for the marker content component. Holds the text of the marker. */
export type MarkerContentProps = Omit<HTMLComponentProps<'span'>, 'size'>;

/**
 * Props for the main Marker component. Shows a status, system note or labeled separator in a conversation. To render
 * the whole marker as a link or button, compose `MarkerRoot` with `asChild` instead.
 *
 * @example
 *   ```tsx
 *   <Marker icon={<SearchIcon />}>Explored 4 files</Marker>
 *   <Marker variant="separator">Today</Marker>
 *   ```;
 */
export interface MarkerProps extends Omit<MarkerRootProps, 'asChild'> {
  /** Class names for customizing different parts of the marker. */
  classNames?: MarkerClassNames;
  /** Props for the marker content component. */
  contentProps?: MarkerContentProps;
  /** Decorative icon or spinner displayed before the content. */
  icon?: ReactNode;
  /** Props for the marker icon component. */
  iconProps?: MarkerIconProps;
}

export type { MarkerVariant };
