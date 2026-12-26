import type {
  AvatarFallbackProps as _AvatarFallbackProps,
  AvatarImageProps as _AvatarImageProps,
  AvatarProps as _AvatarRootProps
} from 'radix-ui/avatar';
import type { ClassValue, HTMLComponentProps, StyledComponentProps } from '../../types/shared';
import type { AvatarSlots } from './avatar-variants';

/** Class names for different slots in the avatar component. Allows customizing styles for specific parts of the avatar. */
export type AvatarUi = Partial<Record<AvatarSlots, ClassValue>>;

/** Props for the avatar root component. Serves as the main container for the avatar element. */
export interface AvatarRootProps extends StyledComponentProps<_AvatarRootProps> {}

/** Props for the avatar fallback component. Displays alternative content when the avatar image fails to load. */
export interface AvatarFallbackProps extends StyledComponentProps<_AvatarFallbackProps> {}

/** Props for the avatar image component. Displays the avatar image from a specified source. */
export interface AvatarImageProps extends StyledComponentProps<_AvatarImageProps> {}

/**
 * Props for the avatar badge component. A small status indicator pinned to the bottom-right corner of the avatar.
 * Inherits `size` from the avatar root.
 *
 * @example
 *   ```jsx
 *   <AvatarRoot>
 *     <AvatarImage src="https://example.com/avatar.jpg" />
 *     <AvatarBadge className="bg-success" />
 *   </AvatarRoot>;
 *   ```;
 */
export type AvatarBadgeProps = HTMLComponentProps<'span'>;

/**
 * Props for the avatar group component. Stacks avatars horizontally with an overlap and a background ring around each
 * one. Its `size` applies to every avatar and count inside unless they set their own.
 *
 * @example
 *   ```jsx
 *   <AvatarGroup>
 *     <Avatar src="https://example.com/a.jpg" fallback="A" />
 *     <Avatar src="https://example.com/b.jpg" fallback="B" />
 *     <AvatarGroupCount>+3</AvatarGroupCount>
 *   </AvatarGroup>;
 *   ```;
 */
export type AvatarGroupProps = HTMLComponentProps<'div'>;

/** Props for the avatar group count component. A circle at the end of an avatar group showing how many are hidden. */
export interface AvatarGroupCountProps extends HTMLComponentProps<'div'> {
  /** Render as the child element instead of a `div`, such as a `button` that opens the full list. */
  asChild?: boolean;
}

/**
 * Props for the main Avatar component. Combines image and fallback content for displaying user avatars with graceful
 * degradation. `className` and `ref` go to the root element; other native attributes go to the image.
 *
 * @example
 *   ```jsx
 *   <Avatar
 *     src="https://example.com/avatar.jpg"
 *     alt="John Doe"
 *     fallback="JD"
 *     delayMs={600}
 *   />;
 *   ```;
 */
export interface AvatarProps extends AvatarImageProps, Pick<AvatarFallbackProps, 'delayMs'> {
  /**
   * Status badge pinned to the bottom-right corner. Pass `true` for a plain dot, or a node (such as an icon) to render
   * inside it.
   */
  badge?: React.ReactNode;
  /** Props for the avatar badge component. */
  badgeProps?: AvatarBadgeProps;
  /** Class names for customizing different parts of the avatar. */
  classNames?: AvatarUi;
  /**
   * Fallback content displayed when the image fails to load or is still loading. Typically shows initials or a
   * placeholder icon.
   */
  fallback?: React.ReactNode;
  /** Props for the avatar fallback component. */
  fallbackProps?: AvatarFallbackProps;
  /** Props for the avatar root component. */
  rootProps?: AvatarRootProps;
}
