import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

// Shared by every item variant. Items without a variant keep the bare layout.
// 所有列表项 variant 共用；未设置 variant 的列表项保持原有的纯布局样式。
const ITEM_SURFACE = [
  'flex-wrap items-center rounded-md border border-transparent outline-none transition-colors',
  'focus-visible:ring-2 focus-visible:ring-primary',
  '[a]:hover:bg-accent/50 [button]:w-full [button]:cursor-pointer [button]:text-start [button]:hover:bg-accent/50'
];

export const listVariants = tv({
  compoundVariants: [
    { class: { item: 'p-7 text-xl' }, size: '2xl', variant: ['muted', 'outline', 'plain'] },
    { class: { item: 'p-5 text-base' }, size: 'lg', variant: ['muted', 'outline', 'plain'] },
    { class: { item: 'p-4 text-sm' }, size: 'md', variant: ['muted', 'outline', 'plain'] },
    { class: { item: 'p-3 text-xs' }, size: 'sm', variant: ['muted', 'outline', 'plain'] },
    { class: { item: 'p-6 text-lg' }, size: 'xl', variant: ['muted', 'outline', 'plain'] },
    { class: { item: 'p-2 text-2xs' }, size: 'xs', variant: ['muted', 'outline', 'plain'] },
    { class: { media: 'size-12 [&_svg:not([class*=size-])]:size-6' }, mediaVariant: 'icon', size: '2xl' },
    { class: { media: 'size-9 [&_svg:not([class*=size-])]:size-4.5' }, mediaVariant: 'icon', size: 'lg' },
    { class: { media: 'size-8 [&_svg:not([class*=size-])]:size-4' }, mediaVariant: 'icon', size: 'md' },
    { class: { media: 'size-7 [&_svg:not([class*=size-])]:size-3.5' }, mediaVariant: 'icon', size: 'sm' },
    { class: { media: 'size-10 [&_svg:not([class*=size-])]:size-5' }, mediaVariant: 'icon', size: 'xl' },
    { class: { media: 'size-6 [&_svg:not([class*=size-])]:size-3' }, mediaVariant: 'icon', size: 'xs' },
    { class: { media: 'size-16' }, mediaVariant: 'image', size: '2xl' },
    { class: { media: 'size-12' }, mediaVariant: 'image', size: 'lg' },
    { class: { media: 'size-10' }, mediaVariant: 'image', size: 'md' },
    { class: { media: 'size-9' }, mediaVariant: 'image', size: 'sm' },
    { class: { media: 'size-14' }, mediaVariant: 'image', size: 'xl' },
    { class: { media: 'size-8' }, mediaVariant: 'image', size: 'xs' }
  ],
  defaultVariants: {
    size: 'md'
  },
  slots: {
    actions: 'flex shrink-0 items-center gap-2',
    // `flex-1` keeps long text on the same line as the media once the item is allowed to wrap.
    // 列表项允许换行后，`flex-1` 保证长文本仍与媒体区处于同一行。
    content: [
      'flex flex-col grow',
      'group-data-[variant]/list-item:min-w-0 group-data-[variant]/list-item:flex-1',
      'group-data-[variant]/list-item:[&+[data-slot=list-content]]:flex-none'
    ],
    description: '[&_p]:leading-relaxed text-muted-foreground',
    footer: 'flex basis-full items-center justify-between gap-2',
    header: 'flex basis-full items-center justify-between gap-2',
    item: 'group/list-item flex list-none',
    media: [
      'flex shrink-0 items-center justify-center gap-2 [&_svg]:pointer-events-none',
      'group-has-[[data-slot=list-description]]/list-item:translate-y-0.5',
      'group-has-[[data-slot=list-description]]/list-item:self-start'
    ],
    root: 'flex flex-col',
    title: 'font-medium tracking-tight'
  },
  variants: {
    mediaVariant: {
      icon: { media: 'rounded-sm border bg-muted' },
      image: { media: 'overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover' }
    },
    size: {
      '2xl': {
        content: 'gap-2',
        item: 'gap-7',
        root: 'gap-7 text-xl',
        title: 'text-2xl leading-[calc(var(--spacing)*6.25)]'
      },
      lg: {
        content: 'gap-1.25',
        item: 'gap-5',
        root: 'gap-5 text-base',
        title: 'text-lg leading-[calc(var(--spacing)*5)]'
      },
      md: {
        content: 'gap-1',
        item: 'gap-4',
        root: 'gap-4 text-sm',
        title: 'text-base leading-[calc(var(--spacing)*4.375)]'
      },
      sm: {
        content: 'gap-1',
        item: 'gap-3',
        root: 'gap-3 text-xs',
        title: 'text-sm leading-[calc(var(--spacing)*3.75)]'
      },
      xl: {
        content: 'gap-1.5',
        item: 'gap-6',
        root: 'gap-6 text-lg',
        title: 'text-xl leading-[calc(var(--spacing)*5.625)]'
      },
      xs: {
        content: 'gap-0.75',
        item: 'gap-2',
        root: 'gap-2 text-2xs',
        title: 'text-xs leading-[calc(var(--spacing)*3.125)]'
      }
    },
    variant: {
      muted: { item: [...ITEM_SURFACE, 'bg-muted/50 [a]:hover:bg-muted [button]:hover:bg-muted'] },
      outline: { item: [...ITEM_SURFACE, 'border-border'] },
      plain: { item: ITEM_SURFACE }
    }
  }
});

export type ListSlots = keyof typeof listVariants.slots;

type ListVariants = VariantProps<typeof listVariants>;

export type ListItemVariant = NonNullable<ListVariants['variant']>;

export type ListMediaVariant = NonNullable<ListVariants['mediaVariant']>;
