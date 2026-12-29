import { tv } from 'tailwind-variants';

export const popoverVariants = tv({
  defaultVariants: {
    size: 'md'
  },
  slots: {
    anchor: 'w-fit',
    arrow: 'w-[1em] h-[0.5em] fill-popover stroke-transparent',
    content: [
      `w-auto rounded-md border bg-popover  text-popover-foreground shadow-md outline-none z-50 will-change-transform`,
      `data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95`,
      `data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95`,
      `data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2`
    ],
    description: 'text-muted-foreground',
    header: 'flex flex-col',
    title: 'font-medium leading-none'
  },
  variants: {
    size: {
      '2xl': {
        arrow: 'text-lg',
        content: 'p-5.5 text-xl',
        header: 'gap-y-2.5 mb-5.5'
      },
      lg: {
        arrow: 'text-sm',
        content: 'p-4.5 text-base',
        header: 'gap-y-2 mb-4.5'
      },
      md: {
        arrow: 'text-xs',
        content: 'p-4 text-sm',
        header: 'gap-y-1.5 mb-4'
      },
      sm: {
        arrow: 'text-2xs',
        content: 'p-3.5 text-xs',
        header: 'gap-y-1.25 mb-3.5'
      },
      xl: {
        arrow: 'text-base',
        content: 'p-5 text-lg',
        header: 'gap-y-2.25 mb-5'
      },
      xs: {
        arrow: 'text-3xs',
        content: 'p-3 text-2xs',
        header: 'gap-y-1 mb-3'
      }
    }
  }
});

export type PopoverSlots = keyof typeof popoverVariants.slots;
