import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { ClassValue, SlotProps, StyledComponentProps, ThemeSize } from '../../types/shared';
import type { ListItemVariant, ListMediaVariant, ListSlots } from './list-variants';

/** Props for the List root component. Main container for list items. */
export interface ListRootProps extends StyledComponentProps<ComponentPropsWithRef<'ul'>> {
  /** The size variant of the list affecting spacing and typography. */
  size?: ThemeSize;
}

/** Props for the List item component. Individual list item container. */
export interface ListItemProps extends StyledComponentProps<ComponentPropsWithRef<'li'>> {
  /**
   * Render as the child element instead of an `li`, such as a link.
   *
   * 渲染为子元素，而不是 `li`，例如链接。
   */
  asChild?: boolean;
  /** The size variant of the list item affecting spacing. */
  size?: ThemeSize;
  /**
   * Visual style. Adds padding, rounded corners, and hover and focus styles; without it the item is layout only.
   *
   * 外观样式。设置后会添加内边距、圆角以及悬停和聚焦样式；不设置时仅有布局。
   */
  variant?: ListItemVariant;
}

/**
 * Props for the List actions component. Holds buttons or icons at the end of an item.
 *
 * 放置列表项末尾的按钮或图标。
 */
export type ListActionsProps = Omit<StyledComponentProps<ComponentPropsWithRef<'div'>>, 'size'>;

/**
 * Props for the List header component. A full-width row above the item content. Requires a `variant` on the item.
 *
 * 位于内容上方、占满整行的区域，需要列表项设置 `variant`。
 */
export type ListHeaderProps = Omit<StyledComponentProps<ComponentPropsWithRef<'div'>>, 'size'>;

/**
 * Props for the List footer component. A full-width row below the item content. Requires a `variant` on the item.
 *
 * 位于内容下方、占满整行的区域，需要列表项设置 `variant`。
 */
export type ListFooterProps = Omit<StyledComponentProps<ComponentPropsWithRef<'div'>>, 'size'>;

/**
 * Props for the List media component. Holds an icon, avatar or image at the start of an item.
 *
 * 放置列表项开头的图标、头像或图片。
 */
export interface ListMediaProps extends StyledComponentProps<ComponentPropsWithRef<'div'>> {
  /**
   * Kind of media. `icon` adds a bordered box and `image` crops the image to a square; unstyled by default.
   *
   * 媒体类型。`icon` 添加带边框的底框，`image` 将图片裁剪为方形；默认无样式。
   */
  variant?: ListMediaVariant;
}

/** Props for the List content component. Container for the main content area within a list item. */
export interface ListContentProps extends StyledComponentProps<ComponentPropsWithRef<'div'>> {
  /** The size variant of the content affecting spacing. */
  size?: ThemeSize;
}

/** Props for the List title component. Displays the title text within a list item. */
export interface ListTitleProps extends StyledComponentProps<ComponentPropsWithRef<'h3'>> {
  /**
   * Render as the child element instead of an `h3`, such as another heading level.
   *
   * 渲染为子元素，而不是 `h3`，例如其他级别的标题。
   */
  asChild?: boolean;
  /** The size variant of the title text. */
  size?: ThemeSize;
}

/** Props for the List description component. Displays the description text within a list item. */
export interface ListDescriptionProps extends StyledComponentProps<ComponentPropsWithRef<'p'>> {
  /**
   * Render as the child element instead of a `p`.
   *
   * 渲染为子元素，而不是 `p`。
   */
  asChild?: boolean;
  /** The size variant of the description text. */
  size?: ThemeSize;
}

/** Class names for different slots in the list component. Allows customizing styles for specific parts of the list. */
export type ListUi = Partial<Record<Exclude<ListSlots, 'actions' | 'footer' | 'header' | 'media'>, ClassValue>>;

/**
 * Props for the main List component. A flexible list component that combines root, item, content, title, and
 * description sections.
 *
 * @example
 *   ```jsx
 *   <List
 *     size="md"
 *     items={[
 *       {
 *         content: 'Additional content',
 *         description: 'Item description',
 *         leading: <Icon />,
 *         title: 'Item Title',
 *         trailing: <ChevronIcon />
 *       }
 *     ]}
 *   />;
 *   ```;
 */
export interface ListProps
  extends
    ListRootProps,
    Pick<ListItemUIProps, 'contentProps' | 'descriptionProps' | 'titleProps' | 'variant'>,
    SlotProps {
  /** Class names for customizing different parts of the list. */
  classNames?: ListUi;

  /** Array of list items to render. */
  items: ListItemUIProps[];
}

/** Props for the ListItemUI component. A composite list item with leading, content, and trailing areas. */
export interface ListItemUIProps extends Omit<ListItemProps, 'asChild' | 'children' | 'content' | 'title'> {
  /** Class names for customizing different parts of the list item. */
  classNames?: ListUi;
  /** Main content area for the list item. Displayed after title and description. */
  content?: ReactNode;
  /** Props for the list content component. */
  contentProps?: ListContentProps;
  /** Description text for the list item. */
  description?: ReactNode;
  /** Props for the list description component. */
  descriptionProps?: ListDescriptionProps;
  /**
   * Custom divider element to display between list items. If not provided, a default divider will be used when divider
   * is true.
   */
  divider?: ReactNode | boolean;
  /** Content displayed at the start of the list item (e.g., avatar, thumbnail). */
  leading?: ReactNode;
  /** Title text for the list item. */
  title?: ReactNode;
  /** Props for the list title component. */
  titleProps?: ListTitleProps;
  /** Content displayed at the end of the list item (e.g., action buttons, badge). */
  trailing?: ReactNode;
}

export type { ListItemVariant, ListMediaVariant };
