import { tv } from 'tailwind-variants';

export const ALERT_DIALOG_BUTTON_CLASS = 'rounded-[9px] wrap-anywhere';

export const dialogVariants = tv({
  compoundVariants: [
    {
      size: ['md', 'lg', 'xl', '2xl'],
      class: {
        header: 'sm:text-start sm:has-[[data-slot=alert-dialog-media]]:grid-cols-[auto_minmax(0,1fr)]',
        media: 'sm:row-span-2 sm:mb-0',
        title: 'sm:justify-start'
      }
    }
  ],
  defaultVariants: {
    size: 'md'
  },
  slots: {
    content: [
      `fixed left-1/2 top-1/2 z-50 flex w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-[14px] border border-border bg-background shadow-sm duration-200`,
      `data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95`,
      `data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95`
    ],
    description: `text-muted-foreground`,
    footer: `flex flex-col-reverse border-t border-border sm:flex-row sm:justify-end has-[[data-slot=alert-dialog-action]]:grid grid-flow-col auto-cols-fr`,
    header: `grid gap-x-4 text-center`,
    media: `inline-flex shrink-0 items-center justify-center mb-2 self-start justify-self-center rounded-lg bg-muted`,
    overlay: [
      `fixed inset-0 z-50 bg-black/10 backdrop-blur-sm in-[.dark]:bg-black/40`,
      `data-[state=open]:animate-in data-[state=open]:fade-in-0`,
      `data-[state=closed]:animate-out data-[state=closed]:fade-out-0`
    ],
    title: `flex items-center justify-center font-semibold leading-snug [&>svg]:size-[1.25em] [&>svg]:shrink-0`
  },
  variants: {
    size: {
      '2xl': {
        content: `gap-y-7 max-w-2xl p-7 text-xl`,
        description: 'text-xl',
        footer: '-mx-7 gap-3 px-7 pt-7',
        header: 'gap-y-3',
        media: 'size-18 [&>svg]:size-9',
        title: 'gap-x-3.5 text-2xl'
      },
      lg: {
        content: `gap-y-5 max-w-lg p-5 text-base`,
        description: 'text-base',
        footer: '-mx-5 gap-2.5 px-5 pt-5',
        header: 'gap-y-2.5',
        media: 'size-14 [&>svg]:size-7',
        title: 'gap-x-2.5 text-lg'
      },
      md: {
        content: `gap-y-4 max-w-[22rem] p-4 text-sm`,
        description: 'text-sm',
        footer: '-mx-4 gap-2 px-4 pt-4',
        header: 'gap-y-2',
        media: 'size-10 [&>svg]:size-6',
        title: 'gap-x-2 text-base'
      },
      sm: {
        content: `gap-y-3.5 max-w-xs p-3.5 text-xs`,
        description: 'text-xs',
        footer: '-mx-3.5 gap-1.5 px-3.5 pt-3.5',
        header: 'gap-y-1.5',
        media: 'size-10 [&>svg]:size-6',
        title: 'gap-x-1.75 text-sm'
      },
      xl: {
        content: `gap-y-6 max-w-xl p-6 text-lg`,
        description: 'text-lg',
        footer: '-mx-6 gap-3 px-6 pt-6',
        header: 'gap-y-3',
        media: 'size-16 [&>svg]:size-8',
        title: 'gap-x-3 text-xl'
      },
      xs: {
        content: `gap-y-3 max-w-72 p-3 text-2xs`,
        description: 'text-2xs',
        footer: '-mx-3 gap-1.5 px-3 pt-3',
        header: 'gap-y-1.5',
        media: 'size-8 [&>svg]:size-4',
        title: 'gap-x-1.5 text-xs'
      }
    }
  }
});

export type DialogSlots = keyof typeof dialogVariants.slots;
