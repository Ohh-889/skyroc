import type { ReactNode } from 'react';
import type { ClassValue, HTMLComponentProps, ThemeOrientation } from '../../types/shared';
import type { ButtonProps } from '../button';
import type { AttachmentMediaVariant, AttachmentSlots } from './attachment-variants';

/** Upload state of an attachment. */
export type AttachmentState = 'done' | 'error' | 'idle' | 'processing' | 'uploading';

/** Class names for different slots in the attachment component. */
export type AttachmentClassNames = Partial<Record<Exclude<AttachmentSlots, 'group'>, ClassValue>>;

/** Props for the attachment root component. The card that holds the media, content and actions. */
export interface AttachmentRootProps extends HTMLComponentProps<'div'> {
  /**
   * Layout direction. `horizontal` puts the media beside the text; `vertical` stacks them as a tile.
   *
   * @default 'horizontal'
   */
  orientation?: ThemeOrientation;
  /**
   * Upload state. Controls the border, media and title styles of the parts inside.
   *
   * @default 'done'
   */
  state?: AttachmentState;
}

/** Props for the attachment media component. Holds a file icon, a spinner or an image preview. */
export interface AttachmentMediaProps extends HTMLComponentProps<'div'> {
  /**
   * Kind of media. `image` makes a direct `img` child cover the area and dims it while the attachment is not ready.
   *
   * @default 'icon'
   */
  variant?: AttachmentMediaVariant;
}

/** Props for the attachment content component. Groups the title and description. */
export type AttachmentContentProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/** Props for the attachment title component. Usually the file name; truncated when too long. */
export type AttachmentTitleProps = Omit<HTMLComponentProps<'span'>, 'size'>;

/** Props for the attachment description component. Supporting text such as file size, progress or an error message. */
export type AttachmentDescriptionProps = HTMLComponentProps<'span'>;

/** Props for the attachment actions component. Holds action buttons and keeps them above the trigger. */
export type AttachmentActionsProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/** Props for the attachment action component. A compact ghost icon button; give it an `aria-label`. */
export type AttachmentActionProps = ButtonProps;

/**
 * Props for the attachment trigger component. An invisible button covering the whole card, for opening or previewing
 * the file. It has no visible text, so give it an `aria-label`.
 */
export interface AttachmentTriggerProps extends Omit<HTMLComponentProps<'button'>, 'size'> {
  /** Render as the child element instead of a `button`, such as a link to the file. */
  asChild?: boolean;
}

/**
 * Props for the main Attachment component. Shows a file with its media, name, details and actions.
 *
 * @example
 *   ```tsx
 *   <Attachment
 *     media={<FileTextIcon />}
 *     title="report.pdf"
 *     description="2.4 MB"
 *     actions={[{ 'aria-label': 'Remove report.pdf', children: <XIcon /> }]}
 *   />;
 *   ```;
 */
export interface AttachmentProps extends Omit<AttachmentRootProps, 'title'> {
  /** Action buttons. Each entry is the props of one `AttachmentAction`; set `key` when the list can change. */
  actions?: AttachmentActionProps[];
  /** Props for the attachment actions component. */
  actionsProps?: AttachmentActionsProps;
  /** Class names for customizing different parts of the attachment. */
  classNames?: AttachmentClassNames;
  /** Props for the attachment content component. */
  contentProps?: AttachmentContentProps;
  /** Supporting text displayed below the title. */
  description?: ReactNode;
  /** Props for the attachment description component. */
  descriptionProps?: AttachmentDescriptionProps;
  /** File icon, spinner or image preview. */
  media?: ReactNode;
  /** Props for the attachment media component. */
  mediaProps?: AttachmentMediaProps;
  /**
   * Kind of media. See `AttachmentMediaProps['variant']`.
   *
   * @default 'icon'
   */
  mediaVariant?: AttachmentMediaVariant;
  /** Main text, usually the file name. */
  title?: ReactNode;
  /** Props for the attachment title component. */
  titleProps?: AttachmentTitleProps;
  /** Props for the attachment trigger component. The whole card becomes clickable only when this is given. */
  triggerProps?: AttachmentTriggerProps;
}

/**
 * Props for the attachment group component. A horizontally scrollable row of attachments.
 *
 * @example
 *   ```tsx
 *   <AttachmentGroup
 *     items={[
 *       { media: <FileTextIcon />, title: 'brief.pdf' },
 *       { media: <FileTextIcon />, title: 'report.pdf' }
 *     ]}
 *   />;
 *   ```;
 */
export interface AttachmentGroupProps extends Omit<HTMLComponentProps<'div'>, 'size'> {
  /** Attachments to render. Each entry is the props of one `Attachment`; set `key` when the list can change. */
  items?: AttachmentProps[];
}

export type { AttachmentMediaVariant };
