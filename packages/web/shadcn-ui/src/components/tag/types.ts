import type { StyledComponentProps, ThemeColor } from '../../types/shared';
import type { TagShape, TagVariant } from './tag-variants';

/**
 * Props for the Tag component. A small, styled label component used to highlight, categorize, or mark items.
 *
 * @example
 *   ```jsx
 *   <Tag
 *     color="primary"
 *     variant="solid"
 *     shape="rounded"
 *   >
 *     New
 *   </Tag>;
 *   ```;
 */
export interface TagProps extends StyledComponentProps<React.ComponentProps<'div'>> {
  /** The color theme of the tag (e.g., primary, secondary, destructive, success, etc.). */
  color?: ThemeColor;
  /** The shape variant of the tag (auto or rounded). */
  shape?: TagShape;
  /** The visual style variant of the tag (solid, pure, outline, soft, ghost, or raw). */
  variant?: TagVariant;
}

export type { TagShape, TagVariant };
