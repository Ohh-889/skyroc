import { tv } from 'tailwind-variants';

export const dialogVariants = tv({
  defaultVariants: {
    size: 'md'
  },
  slots: {
    close: `absolute`,
    content: [
      `fixed left-1/2 top-1/2 z-50 flex w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-[14px] border border-border bg-background shadow-sm outline-none duration-200`,
      `data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95`,
      `data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95`
    ],
    description: `text-muted-foreground`,
    // Negative margins below match the content padding of both Dialog and Drawer, which share this footer.
    // 下方的负边距与 Dialog、Drawer 的内容内边距一致，两者共用这个 footer
    footer: `flex flex-col-reverse border-t border-border sm:flex-row sm:justify-end`,
    header: `flex flex-col text-start`,
    overlay: [
      `fixed inset-0 z-50 bg-black/10 backdrop-blur-sm in-[.dark]:bg-black/40`,
      `data-[state=open]:animate-in data-[state=open]:fade-in-0`,
      `data-[state=closed]:animate-out data-[state=closed]:fade-out-0`
    ],
    title: `flex items-center font-semibold leading-snug`
  },
  variants: {
    size: {
      '2xl': {
        close: 'end-6 top-6',
        content: `gap-y-7 max-w-3xl p-7 text-xl`,
        description: 'text-xl',
        footer: '-mx-7 gap-3 px-7 pt-7',
        header: 'gap-y-3',
        title: 'gap-x-3.5 text-2xl'
      },
      lg: {
        close: 'end-4 top-4',
        content: `gap-y-5 max-w-xl p-5 text-base`,
        description: 'text-base',
        footer: '-mx-5 gap-2.5 px-5 pt-5',
        header: 'gap-y-2.5',
        title: 'gap-x-2.5 text-lg'
      },
      md: {
        close: 'end-3 top-3',
        content: `gap-y-4 max-w-lg p-4 text-sm`,
        description: 'text-sm',
        footer: '-mx-4 gap-2 px-4 pt-4',
        header: 'gap-y-2',
        title: 'gap-x-2 text-base'
      },
      sm: {
        close: 'end-2 top-2',
        content: `gap-y-3 max-w-md p-3 text-xs`,
        description: 'text-xs',
        footer: '-mx-3 gap-1.5 px-3 pt-3',
        header: 'gap-y-1.5',
        title: 'gap-x-1.75 text-sm'
      },
      xl: {
        close: 'end-5 top-5',
        content: `gap-y-6 max-w-2xl p-6 text-lg`,
        description: 'text-lg',
        footer: '-mx-6 gap-3 px-6 pt-6',
        header: 'gap-y-3',
        title: 'gap-x-3 text-xl'
      },
      xs: {
        close: 'end-1.5 top-1.5',
        content: `gap-y-2 max-w-md p-2 text-2xs`,
        description: 'text-2xs',
        footer: '-mx-2 gap-1.5 px-2 pt-2',
        header: 'gap-y-1.5',
        title: 'gap-x-1.5 text-xs'
      }
    }
  }
});

export type DialogSlots = keyof typeof dialogVariants.slots;
