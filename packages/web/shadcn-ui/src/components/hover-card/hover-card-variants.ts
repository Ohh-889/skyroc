import { tv } from 'tailwind-variants';

export const hoverCardVariants = tv({
  defaultVariants: {
    size: 'md'
  },
  slots: {
    arrow: 'w-[1em] h-[0.5em] fill-popover stroke-transparent',
    content: [
      `z-50 origin-[var(--radix-hover-card-content-transform-origin)] rounded-md border bg-popover text-popover-foreground shadow-md outline-none will-change-transform`,
      `data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95`,
      `data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95`,
      `data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2`
    ]
  },
  variants: {
    size: {
      '2xl': {
        arrow: 'text-lg',
        content: 'w-96 p-5.5 text-xl'
      },
      lg: {
        arrow: 'text-sm',
        content: 'w-72 p-4.5 text-base'
      },
      md: {
        arrow: 'text-xs',
        content: 'w-64 p-4 text-sm'
      },
      sm: {
        arrow: 'text-2xs',
        content: 'w-56 p-3.5 text-xs'
      },
      xl: {
        arrow: 'text-base',
        content: 'w-80 p-5 text-lg'
      },
      xs: {
        arrow: 'text-3xs',
        content: 'w-48 p-3 text-2xs'
      }
    }
  }
});

export type HoverCardSlots = keyof typeof hoverCardVariants.slots;
