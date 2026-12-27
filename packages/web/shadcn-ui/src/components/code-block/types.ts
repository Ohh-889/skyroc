import type { ReactNode } from 'react';
import type { ClassValue, HTMLComponentProps } from '../../types/shared';
import type { ButtonProps } from '../button';
import type { CodeBlockLineVariant, CodeBlockSlots, CodeBlockVariant } from './code-block-variants';

/** Class names for different slots in the code block component. */
export type CodeBlockClassNames = Partial<Record<Exclude<CodeBlockSlots, 'code' | 'line'>, ClassValue>>;

/** Props for the code block root component. The frame that sets the size and color of the parts inside. */
export interface CodeBlockRootProps extends HTMLComponentProps<'div'> {
  /**
   * Visual treatment. `destructive` is for errors and failed output.
   *
   * @default 'default'
   */
  variant?: CodeBlockVariant;
}

/** Props for the code block header component. Holds the title and actions. */
export type CodeBlockHeaderProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/** Props for the code block title component. Usually a file name; truncated when too long. */
export type CodeBlockTitleProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/**
 * Props for the code block actions component. Holds action buttons. As a direct child of the root it floats at the top
 * end and shows on hover or focus.
 */
export type CodeBlockActionsProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/** Props for the code block footer component. A row below the content, such as a show more button. */
export type CodeBlockFooterProps = Omit<HTMLComponentProps<'div'>, 'size'>;

/** Props for the code block copy button component. A compact ghost icon button that copies `value`. */
export interface CodeBlockCopyButtonProps extends Omit<ButtonProps, 'asChild' | 'children' | 'value'> {
  /**
   * Accessible name after copying, also announced to screen readers.
   *
   * @default 'Copied'
   */
  copiedLabel?: string;
  /**
   * Accessible name before copying.
   *
   * @default 'Copy'
   */
  copyLabel?: string;
  /** Text written to the clipboard. */
  value: string;
}

/** Props for the code block content component. The scrollable `pre`; always left to right. */
export interface CodeBlockContentProps extends Omit<HTMLComponentProps<'pre'>, 'size'> {
  /**
   * Show line numbers. A string child is split into lines; other children must be `CodeBlockLine` elements.
   *
   * @default false
   */
  lineNumbers?: boolean;
  /**
   * Number of the first line, for a snippet from the middle of a file.
   *
   * @default 1
   */
  startLine?: number;
  /**
   * Wrap long lines instead of scrolling horizontally.
   *
   * @default false
   */
  wrap?: boolean;
}

/** Props for the code block line component. One line of code, as text or highlighted tokens. */
export interface CodeBlockLineProps extends Omit<HTMLComponentProps<'span'>, 'size'> {
  /**
   * Visual treatment. `added` and `removed` also show a `+` or `−` marker.
   *
   * @default 'default'
   */
  variant?: CodeBlockLineVariant;
}

/** Props for the code block highlight component. Renders highlighted lines inside `CodeBlockContent`. */
export interface CodeBlockHighlightProps {
  /** Source text. */
  code: string;
  /** Language name or alias, or `ansi` for terminal output. An unsupported language shows plain text. */
  language: string;
}

/**
 * Props for the main CodeBlock component. Shows code, terminal output or a diff, with an optional title, actions and
 * footer.
 *
 * @example
 *   ```tsx
 *   <CodeBlock
 *     code={'const a = 1;\nconst b = 2;'}
 *     language="ts"
 *     lineNumbers
 *     title="index.ts"
 *   />;
 *   ```;
 */
export interface CodeBlockProps
  extends Omit<CodeBlockRootProps, 'title'>, Pick<CodeBlockContentProps, 'lineNumbers' | 'startLine' | 'wrap'> {
  /** Extra action buttons, displayed before the copy button. */
  actions?: ReactNode;
  /** Props for the code block actions component. */
  actionsProps?: CodeBlockActionsProps;
  /** `CodeBlockLine` elements displayed in place of `code`, for diffs, highlighted lines or colored tokens. */
  children?: ReactNode;
  /** Class names for customizing different parts of the code block. */
  classNames?: CodeBlockClassNames;
  /** Source text. Displayed when there are no `children`, and always used as the text to copy. */
  code?: string;
  /** Props for the code block content component. */
  contentProps?: CodeBlockContentProps;
  /**
   * Show the copy button. It needs `code`.
   *
   * @default true
   */
  copyable?: boolean;
  /** Props for the code block copy button component. */
  copyButtonProps?: Partial<CodeBlockCopyButtonProps>;
  /** Content displayed below the code. */
  footer?: ReactNode;
  /** Props for the code block footer component. */
  footerProps?: CodeBlockFooterProps;
  /** Props for the code block header component. */
  headerProps?: CodeBlockHeaderProps;
  /**
   * Language of `code`, such as `ts`, or `ansi` for terminal output. Turns on syntax highlighting; Shiki is only loaded
   * when it is set. An unsupported language shows plain text.
   */
  language?: string;
  /** Title, usually a file name. Without it there is no header and the actions float over the code. */
  title?: ReactNode;
  /** Props for the code block title component. */
  titleProps?: CodeBlockTitleProps;
}

export type { CodeBlockLineVariant, CodeBlockVariant };
