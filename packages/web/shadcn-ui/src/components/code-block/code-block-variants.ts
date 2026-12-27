import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

/**
 * `size` is only set on the root: the font size is inherited and the padding is shared through `--code-block-p`, so
 * composed parts do not need it.
 *
 * `size` 只设置在 root 上：字号靠继承，内边距通过 `--code-block-p` 共享，组合使用时无需逐个传递。
 */
export const codeBlockVariants = tv({
  defaultVariants: {
    lineVariant: 'default',
    size: 'md',
    variant: 'default'
  },
  slots: {
    // Floats over the top end corner when it is a direct child of the root, that is, when there is no header.
    // 没有 header、直接放在 root 下时，浮动在右上角
    actions: [
      '-my-1 -me-1 ms-auto flex shrink-0 items-center gap-1',
      '[[data-slot=code-block-root]>&]:absolute [[data-slot=code-block-root]>&]:end-1.5 [[data-slot=code-block-root]>&]:top-1.5',
      '[[data-slot=code-block-root]>&]:z-10 [[data-slot=code-block-root]>&]:m-0 [[data-slot=code-block-root]>&]:rounded-md',
      '[[data-slot=code-block-root]>&]:bg-card [[data-slot=code-block-root]>&]:ring-1 [[data-slot=code-block-root]>&]:ring-border',
      '[[data-slot=code-block-root]>&]:opacity-0 [[data-slot=code-block-root]>&]:transition-opacity',
      '[[data-slot=code-block-root]>&]:group-focus-within/code-block:opacity-100',
      '[[data-slot=code-block-root]>&]:group-hover/code-block:opacity-100',
      '[[data-slot=code-block-root]>&]:pointer-coarse:opacity-100'
    ],
    code: 'grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0',
    content: [
      'min-h-0 min-w-0 overflow-auto p-(--code-block-p) text-start font-mono leading-relaxed outline-none',
      // Unlike break-word, wrap-anywhere also lowers the minimum width, so a long URL cannot stretch the grid.
      // 与 break-word 不同，wrap-anywhere 会同时降低最小宽度，长 URL 不会撑宽网格
      '[scrollbar-width:thin] data-wrap:wrap-anywhere data-wrap:whitespace-pre-wrap',
      'group-has-data-[slot=code-block-header]/code-block:pt-2 group-has-data-[slot=code-block-footer]/code-block:pb-2'
    ],
    copyButton: '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-3.5',
    footer: 'flex min-w-0 shrink-0 items-center gap-2 px-(--code-block-p) pb-(--code-block-p) text-muted-foreground',
    header: 'flex min-w-0 shrink-0 items-center gap-2 px-(--code-block-p) pt-(--code-block-p)',
    // `before` is the line number and `after` the diff marker; as pseudo-elements neither is copied with a selection.
    // before 是行号，after 是 diff 标记；伪元素不会随选区一起被复制
    line: [
      'relative -mx-(--code-block-p) block min-h-lh px-(--code-block-p)',
      'after:absolute after:start-0 after:top-0 after:w-(--code-block-p) after:text-center after:select-none',
      'in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-3',
      'in-data-numbered:[counter-increment:line] in-data-numbered:before:min-w-[2ch] in-data-numbered:before:text-end',
      'in-data-numbered:before:whitespace-nowrap in-data-numbered:before:text-muted-foreground in-data-numbered:before:select-none',
      'in-data-numbered:before:content-[counter(line)]',
      // Empty alternative text keeps the number away from screen readers.
      // 替代文本留空，读屏不会读出行号
      "in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']"
    ],
    root: [
      'group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-lg border bg-card',
      'has-[>[data-slot=code-block-content]:focus-visible]:ring-2',
      'has-[>[data-slot=code-block-content]:focus-visible]:ring-primary'
    ],
    title: [
      'min-w-0 truncate font-medium',
      '[&_svg]:pointer-events-none [&_svg]:me-1.5 [&_svg]:inline-block [&_svg]:align-middle',
      '[&_svg:not([class*=size-])]:size-3.5'
    ]
  },
  variants: {
    lineVariant: {
      added: { line: "bg-success/10 after:text-success after:content-['+']" },
      default: { line: '' },
      highlighted: { line: 'bg-muted' },
      removed: { line: "bg-destructive/10 after:text-destructive after:content-['−']" }
    },
    size: {
      '2xl': { root: 'text-xl [--code-block-p:--spacing(4.5)]' },
      lg: { root: 'text-base [--code-block-p:--spacing(3.5)]' },
      md: { root: 'text-sm [--code-block-p:--spacing(3)]' },
      sm: { root: 'text-xs [--code-block-p:--spacing(2.5)]' },
      xl: { root: 'text-lg [--code-block-p:--spacing(4)]' },
      xs: { root: 'text-2xs [--code-block-p:--spacing(2)]' }
    },
    variant: {
      default: { root: 'text-card-foreground' },
      destructive: { root: 'border-destructive/30 text-destructive' }
    }
  }
});

export type CodeBlockSlots = keyof typeof codeBlockVariants.slots;

type CodeBlockVariantProps = VariantProps<typeof codeBlockVariants>;

export type CodeBlockVariant = NonNullable<CodeBlockVariantProps['variant']>;

export type CodeBlockLineVariant = NonNullable<CodeBlockVariantProps['lineVariant']>;
