import { tv } from 'tailwind-variants';
import { dialogVariants } from '../dialog/dialog-variants';

export const bottomSheetVariants = tv({
  defaultVariants: {
    size: 'md'
  },
  slots: {
    ...dialogVariants.slots,
    // 限制最大高度，超出部分在 contentBody 内滚动，knob 始终可见
    content: `fixed inset-x-0 bottom-0 z-50 flex flex-col border bg-background`,
    contentBody: `mx-auto flex min-h-0 w-full flex-col overflow-y-auto`,
    knob: `relative mx-auto shrink-0 cursor-grab active:cursor-grabbing rounded-full bg-muted`
  },
  variants: {
    size: {
      '2xl': {
        content: `max-h-[calc(100dvh-7.5rem)] rounded-t-[16px]`,
        contentBody: `gap-y-6 max-w-3xl px-7 py-6 text-xl`,
        knob: 'mt-13 h-3.5 w-40'
      },
      lg: {
        content: `max-h-[calc(100dvh-6.5rem)] rounded-t-[12px]`,
        contentBody: `gap-y-4 max-w-xl px-5 py-4 text-base`,
        knob: 'mt-9 h-2.5 w-30'
      },
      md: {
        content: `max-h-[calc(100dvh-6rem)] rounded-t-[10px]`,
        contentBody: `gap-y-3 max-w-lg px-4 py-3 text-sm`,
        knob: 'mt-7 h-2 w-25'
      },
      sm: {
        content: `max-h-[calc(100dvh-5.5rem)] rounded-t-[8px]`,
        contentBody: `gap-y-2 max-w-md px-3 py-2 text-xs`,
        knob: 'mt-5.5 h-1.75 w-22'
      },
      xl: {
        content: `max-h-[calc(100dvh-7rem)] rounded-t-[14px]`,
        contentBody: `gap-y-5 max-w-2xl px-6 py-5 text-lg`,
        knob: 'mt-11 h-3 w-35'
      },
      xs: {
        content: `max-h-[calc(100dvh-5rem)] rounded-t-[6px]`,
        contentBody: `gap-y-1.5 max-w-md px-2 py-1.5 text-2xs`,
        knob: 'mt-4.5 h-1.5 w-20'
      }
    }
  }
});

export type BottomSheetSlots = keyof typeof bottomSheetVariants.slots;
