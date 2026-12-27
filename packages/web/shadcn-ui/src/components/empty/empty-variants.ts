import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

export const emptyVariants = tv({
  defaultVariants: {
    mediaVariant: 'default',
    size: 'md'
  },
  slots: {
    content: 'flex w-full max-w-sm min-w-0 flex-col items-center text-balance',
    description: 'text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
    header: 'flex max-w-sm flex-col items-center text-center',
    media: 'flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0',
    root: 'flex min-w-0 flex-1 flex-col items-center justify-center rounded-lg border-dashed text-center text-balance',
    title: 'font-medium tracking-tight'
  },
  variants: {
    mediaVariant: {
      default: { media: 'bg-transparent' },
      icon: { media: 'rounded-lg bg-muted text-foreground' }
    },
    size: {
      '2xl': {
        content: 'gap-5 text-xl',
        description: 'text-xl/relaxed',
        header: 'gap-3',
        media: 'mb-3',
        root: 'gap-8 p-14',
        title: 'text-2xl'
      },
      lg: {
        content: 'gap-4 text-base',
        description: 'text-base/relaxed',
        header: 'gap-2.5',
        media: 'mb-2.5',
        root: 'gap-7 p-12',
        title: 'text-xl'
      },
      md: {
        content: 'gap-4 text-sm',
        description: 'text-sm/relaxed',
        header: 'gap-2',
        media: 'mb-2',
        root: 'gap-6 p-6 md:p-12',
        title: 'text-lg'
      },
      sm: {
        content: 'gap-3 text-xs',
        description: 'text-xs/relaxed',
        header: 'gap-1.5',
        media: 'mb-1.5',
        root: 'gap-5 p-5 md:p-8',
        title: 'text-base'
      },
      xl: {
        content: 'gap-5 text-lg',
        description: 'text-lg/relaxed',
        header: 'gap-3',
        media: 'mb-3',
        root: 'gap-8 p-12',
        title: 'text-xl'
      },
      xs: {
        content: 'gap-2 text-2xs',
        description: 'text-2xs/relaxed',
        header: 'gap-1',
        media: 'mb-1',
        root: 'gap-4 p-4',
        title: 'text-sm'
      }
    }
  },
  compoundVariants: [
    { class: { media: 'size-8 [&_svg:not([class*=size-])]:size-4' }, mediaVariant: 'icon', size: 'xs' },
    { class: { media: 'size-9 [&_svg:not([class*=size-])]:size-5' }, mediaVariant: 'icon', size: 'sm' },
    { class: { media: 'size-10 [&_svg:not([class*=size-])]:size-6' }, mediaVariant: 'icon', size: 'md' },
    { class: { media: 'size-12 [&_svg:not([class*=size-])]:size-7' }, mediaVariant: 'icon', size: 'lg' },
    { class: { media: 'size-14 [&_svg:not([class*=size-])]:size-8' }, mediaVariant: 'icon', size: 'xl' },
    { class: { media: 'size-16 [&_svg:not([class*=size-])]:size-9' }, mediaVariant: 'icon', size: '2xl' }
  ]
});

export type EmptySlots = keyof typeof emptyVariants.slots;

export type EmptyMediaVariant = NonNullable<VariantProps<typeof emptyVariants>['mediaVariant']>;
