import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

/** `variant` 与 `align` 只设置在 root 上，内容通过 `group/bubble` 读取 root 的 data 属性，组合使用时无需重复传递。 */
export const bubbleVariants = tv({
  defaultVariants: {
    reactionsAlign: 'end',
    reactionsSide: 'bottom',
    size: 'md'
  },
  slots: {
    content: [
      'w-fit max-w-full min-w-0 overflow-hidden border border-transparent leading-relaxed wrap-break-word',
      'group-data-[align=end]/bubble:self-end',
      // 通过 asChild 渲染为按钮或链接时的交互样式
      '[&:is(button,a)]:cursor-pointer [&:is(button,a)]:text-start [&:is(button,a)]:transition-colors',
      '[&:is(button,a)]:outline-none [&:is(button,a)]:focus-visible:ring-2 [&:is(button,a)]:focus-visible:ring-primary',
      'group-data-[variant=default]/bubble:bg-primary group-data-[variant=default]/bubble:text-primary-foreground',
      'group-data-[variant=default]/bubble:[&:is(button,a)]:hover:bg-primary/80',
      'group-data-[variant=secondary]/bubble:bg-secondary group-data-[variant=secondary]/bubble:text-secondary-foreground',
      'group-data-[variant=secondary]/bubble:[&:is(button,a)]:hover:bg-secondary/80',
      'group-data-[variant=muted]/bubble:bg-muted',
      'group-data-[variant=muted]/bubble:[&:is(button,a)]:hover:bg-muted/80',
      'group-data-[variant=tinted]/bubble:bg-primary/10 dark:group-data-[variant=tinted]/bubble:bg-primary/20',
      'group-data-[variant=tinted]/bubble:[&:is(button,a)]:hover:bg-primary/15',
      'dark:group-data-[variant=tinted]/bubble:[&:is(button,a)]:hover:bg-primary/25',
      'group-data-[variant=outline]/bubble:border-border group-data-[variant=outline]/bubble:bg-background',
      'group-data-[variant=outline]/bubble:[&:is(button,a)]:hover:bg-muted',
      'group-data-[variant=ghost]/bubble:rounded-none group-data-[variant=ghost]/bubble:border-0',
      'group-data-[variant=ghost]/bubble:p-0 group-data-[variant=ghost]/bubble:[&:is(button,a)]:hover:bg-muted',
      'group-data-[variant=destructive]/bubble:bg-destructive/10 group-data-[variant=destructive]/bubble:text-destructive',
      'dark:group-data-[variant=destructive]/bubble:bg-destructive/20',
      'group-data-[variant=destructive]/bubble:[&:is(button,a)]:hover:bg-destructive/20',
      'dark:group-data-[variant=destructive]/bubble:[&:is(button,a)]:hover:bg-destructive/30'
    ],
    group: 'flex min-w-0 flex-col gap-2',
    reactions: [
      'absolute z-10 flex w-fit shrink-0 items-center justify-center gap-1 rounded-full',
      'bg-muted text-foreground ring-2 ring-background has-[button]:p-0'
    ],
    root: [
      'group/bubble relative flex w-fit max-w-[80%] min-w-0 flex-col gap-1',
      'data-[align=end]:self-end data-[variant=ghost]:max-w-full'
    ]
  },
  variants: {
    reactionsAlign: {
      end: { reactions: 'end-3' },
      start: { reactions: 'start-3' }
    },
    reactionsSide: {
      bottom: { reactions: 'bottom-0 translate-y-3/4' },
      top: { reactions: 'top-0 -translate-y-3/4' }
    },
    size: {
      '2xl': { content: 'rounded-2xl px-4.5 py-3.5 text-xl', reactions: 'px-2.5 py-1 text-xl' },
      lg: { content: 'rounded-xl px-3.5 py-2.5 text-base', reactions: 'px-1.75 py-0.5 text-base' },
      md: { content: 'rounded-xl px-3 py-2 text-sm', reactions: 'px-1.5 py-0.5 text-sm' },
      sm: { content: 'rounded-xl px-2.5 py-1.5 text-xs', reactions: 'px-1.25 py-0.5 text-xs' },
      xl: { content: 'rounded-2xl px-4 py-3 text-lg', reactions: 'px-2 py-0.5 text-lg' },
      xs: { content: 'rounded-lg px-2 py-1 text-2xs', reactions: 'px-1 py-0.5 text-2xs' }
    }
  }
});

export type BubbleSlots = keyof typeof bubbleVariants.slots;

type BubbleVariantProps = VariantProps<typeof bubbleVariants>;

export type BubbleReactionsAlign = NonNullable<BubbleVariantProps['reactionsAlign']>;

export type BubbleReactionsSide = NonNullable<BubbleVariantProps['reactionsSide']>;
