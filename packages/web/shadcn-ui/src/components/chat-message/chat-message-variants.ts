import { tv } from 'tailwind-variants';

/**
 * `align` and `size` are only set on the root: the content side is read from `group/chat-message`, the font size is
 * inherited, and the other dimensions are shared through CSS variables, so composed parts do not need them.
 *
 * `align` 和 `size` 只设置在 root 上：内容通过 `group/chat-message` 读取对齐方向，字号靠继承，其余尺寸通过 CSS 变量共享，组合使用时无需逐个传递。
 */
export const chatMessageVariants = tv({
  defaultVariants: {
    size: 'md'
  },
  slots: {
    // Lines up with the bubble instead of the footer: the bottom margin equals the footer height plus the content gap.
    // 与气泡而不是 footer 底部对齐：下外边距等于 footer 高度加内容间距
    avatar: [
      'flex min-w-(--message-avatar) shrink-0 items-center justify-center self-end',
      'group-has-data-[slot=chat-message-footer]/chat-message:mb-[calc(var(--message-footer)_+_--spacing(2))]'
    ],
    content: [
      'flex w-full min-w-0 flex-col justify-end gap-2 wrap-break-word',
      'group-data-[align=end]/chat-message:*:data-slot:self-end'
    ],
    footer: [
      'flex min-h-(--message-footer) max-w-full min-w-0 items-center gap-1 px-3 text-muted-foreground',
      'group-has-[[data-slot=bubble-root][data-variant=ghost]]/chat-message:px-0'
    ],
    group: 'flex min-w-0 flex-col gap-2',
    header: [
      'flex max-w-full min-w-0 items-center gap-1 px-3 font-medium text-muted-foreground',
      'group-has-[[data-slot=bubble-root][data-variant=ghost]]/chat-message:px-0'
    ],
    root: 'group/chat-message relative flex w-full min-w-0 gap-2 data-[align=end]:flex-row-reverse'
  },
  variants: {
    size: {
      '2xl': { root: 'text-lg [--message-avatar:--spacing(16)] [--message-footer:--spacing(12)]' },
      lg: { root: 'text-sm [--message-avatar:--spacing(12)] [--message-footer:--spacing(7)]' },
      md: { root: 'text-xs [--message-avatar:--spacing(10)] [--message-footer:--spacing(6)]' },
      sm: { root: 'text-2xs [--message-avatar:--spacing(8)] [--message-footer:--spacing(6)]' },
      xl: { root: 'text-base [--message-avatar:--spacing(14)] [--message-footer:--spacing(9)]' },
      xs: { root: 'text-2xs [--message-avatar:--spacing(6)] [--message-footer:--spacing(6)]' }
    }
  }
});

export type ChatMessageSlots = keyof typeof chatMessageVariants.slots;
