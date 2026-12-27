import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

/** `state` 与 `orientation` 只设置在 root 上，子组件通过 `group/attachment` 读取 root 的 data 属性，组合使用时无需逐个传递。 */
export const attachmentVariants = tv({
  compoundVariants: [
    { class: { root: 'w-20' }, orientation: 'vertical', size: 'xs' },
    { class: { root: 'w-24' }, orientation: 'vertical', size: 'sm' },
    { class: { root: 'w-30' }, orientation: 'vertical', size: 'md' },
    { class: { root: 'w-36' }, orientation: 'vertical', size: 'lg' },
    { class: { root: 'w-40' }, orientation: 'vertical', size: 'xl' },
    { class: { root: 'w-48' }, orientation: 'vertical', size: '2xl' }
  ],
  defaultVariants: {
    mediaVariant: 'icon',
    orientation: 'horizontal',
    size: 'md'
  },
  slots: {
    action: '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-3.5',
    // z-20 高于 trigger 的 z-10，保证按钮不会被整卡点击区域盖住
    actions: [
      'relative z-20 flex shrink-0 items-center',
      'group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:top-3',
      'group-data-[orientation=vertical]/attachment:end-3 group-data-[orientation=vertical]/attachment:gap-1'
    ],
    content: 'max-w-full min-w-0 flex-1 leading-tight',
    description: [
      'mt-0.5 block max-w-full min-w-0 truncate text-muted-foreground',
      'group-data-[state=error]/attachment:text-destructive/80'
    ],
    group: [
      'flex min-w-0 snap-x snap-mandatory scroll-px-1 gap-3 overflow-x-auto overscroll-x-contain p-1',
      '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:snap-start'
    ],
    media: [
      'relative flex aspect-square shrink-0 items-center justify-center overflow-hidden bg-muted text-foreground',
      'group-data-[orientation=vertical]/attachment:w-full',
      'group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0'
    ],
    root: [
      'group/attachment relative flex max-w-full min-w-0 shrink-0 border bg-card text-card-foreground transition-colors',
      'has-[>[data-slot=attachment-trigger]]:hover:bg-muted/50',
      'has-[>[data-slot=attachment-trigger]:focus-visible]:ring-2',
      'has-[>[data-slot=attachment-trigger]:focus-visible]:ring-primary',
      'data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed'
    ],
    title: [
      'block max-w-full min-w-0 truncate font-medium',
      'motion-safe:group-data-[state=processing]/attachment:animate-pulse',
      'motion-safe:group-data-[state=uploading]/attachment:animate-pulse'
    ],
    trigger: 'absolute inset-0 z-10 cursor-pointer rounded-[inherit] outline-none'
  },
  variants: {
    mediaVariant: {
      icon: { media: '' },
      image: {
        media: [
          '[&>img]:size-full [&>img]:object-cover',
          'group-data-[state=error]/attachment:opacity-60 group-data-[state=processing]/attachment:opacity-60',
          'group-data-[state=uploading]/attachment:opacity-60'
        ]
      }
    },
    orientation: {
      horizontal: { root: 'w-fit min-w-40 flex-wrap items-center' },
      vertical: { root: 'flex-col' }
    },
    size: {
      '2xl': {
        description: 'text-lg',
        media: 'w-16 rounded-lg [&_svg:not([class*=size-])]:size-7',
        root: 'gap-3.5 rounded-xl p-3.5 text-xl'
      },
      lg: {
        description: 'text-sm',
        media: 'w-12 rounded-lg [&_svg:not([class*=size-])]:size-5',
        root: 'gap-2.5 rounded-xl p-2.5 text-base'
      },
      md: {
        description: 'text-xs',
        media: 'w-10 rounded-lg [&_svg:not([class*=size-])]:size-4',
        root: 'gap-2 rounded-xl p-2 text-sm'
      },
      sm: {
        description: 'text-2xs',
        media: 'w-8 rounded-lg [&_svg:not([class*=size-])]:size-4',
        root: 'gap-1.75 rounded-xl p-1.5 text-xs'
      },
      xl: {
        description: 'text-base',
        media: 'w-14 rounded-lg [&_svg:not([class*=size-])]:size-6',
        root: 'gap-3 rounded-xl p-3 text-lg'
      },
      xs: {
        description: 'text-2xs',
        media: 'w-7 rounded-md [&_svg:not([class*=size-])]:size-3.5',
        root: 'gap-1.5 rounded-lg p-1 text-2xs'
      }
    }
  }
});

export type AttachmentSlots = keyof typeof attachmentVariants.slots;

export type AttachmentMediaVariant = NonNullable<VariantProps<typeof attachmentVariants>['mediaVariant']>;
