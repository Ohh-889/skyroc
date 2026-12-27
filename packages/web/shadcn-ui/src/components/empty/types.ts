import type { ReactNode } from 'react';
import type { ClassValue, HTMLComponentProps } from '../../types/shared';
import type { EmptyMediaVariant, EmptySlots } from './empty-variants';

/** Class names for different slots in the empty component. */
export type EmptyClassNames = Partial<Record<EmptySlots, ClassValue>>;

/** Props for the empty root component. The outer container that centers the empty state. */
export type EmptyRootProps = HTMLComponentProps<'div'>;

/** Props for the empty header component. Groups the media, title and description. */
export type EmptyHeaderProps = HTMLComponentProps<'div'>;

/** Props for the empty media component. Holds an icon, avatar or illustration above the title. */
export interface EmptyMediaProps extends HTMLComponentProps<'div'> {
  /**
   * Visual treatment of the media area. `icon` wraps the content in a tinted square sized for an icon; `default`
   * renders it as is.
   *
   * @default 'default'
   */
  variant?: EmptyMediaVariant;
}

/** Props for the empty title component. The main message of the empty state. */
export type EmptyTitleProps = HTMLComponentProps<'div'>;

/** Props for the empty description component. Supporting text below the title; links inside it are underlined. */
export type EmptyDescriptionProps = HTMLComponentProps<'div'>;

/** Props for the empty content component. Holds actions such as buttons or a search input below the header. */
export type EmptyContentProps = HTMLComponentProps<'div'>;

/**
 * Props for the main Empty component. Shows a placeholder when there is no data, with optional media, title,
 * description and actions.
 *
 * @example
 *   ```tsx
 *   <Empty
 *     media={<FolderIcon />}
 *     mediaVariant="icon"
 *     title="No projects yet"
 *     description="Create your first project to get started."
 *   >
 *     <Button>Create project</Button>
 *   </Empty>;
 *   ```;
 */
export interface EmptyProps extends Omit<EmptyRootProps, 'title'> {
  /** Class names for customizing different parts of the empty state. */
  classNames?: EmptyClassNames;
  /** Props for the empty content component that wraps `children`. */
  contentProps?: EmptyContentProps;
  /** Supporting text displayed below the title. */
  description?: ReactNode;
  /** Props for the empty description component. */
  descriptionProps?: EmptyDescriptionProps;
  /** Props for the empty header component. */
  headerProps?: EmptyHeaderProps;
  /** Icon, avatar or illustration displayed above the title. */
  media?: ReactNode;
  /** Props for the empty media component. */
  mediaProps?: EmptyMediaProps;
  /**
   * Visual treatment of the media area. See `EmptyMediaProps['variant']`.
   *
   * @default 'default'
   */
  mediaVariant?: EmptyMediaVariant;
  /** Main message of the empty state. */
  title?: ReactNode;
  /** Props for the empty title component. */
  titleProps?: EmptyTitleProps;
}

export type { EmptyMediaVariant };
