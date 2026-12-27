import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

/**
 * 布局：root 为 flex-wrap，inline 方向的 addon 与控件同行，block 方向的 addon 用 basis-full 独占一行， 再用 order 排出「block-start → inline-start
 * → 控件 → inline-end → block-end」的顺序。
 *
 * 尺寸只作用在 root 上，通过子选择器控制控件与 addon 的内边距，组合使用时子组件无需逐个传 `size`。
 */
export const inputGroupVariants = tv({
  defaultVariants: {
    align: 'inline-start',
    size: 'md'
  },
  slots: {
    addon: [
      'flex cursor-text items-center justify-center text-muted-foreground select-none',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-1em'
    ],
    control: [
      'min-w-0 flex-1 self-stretch border-0 bg-transparent outline-none',
      'placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50'
    ],
    root: [
      'relative flex w-full min-w-0 flex-wrap items-center rounded-md border border-solid border-input bg-background',
      // 类名必须完整写出，拼接的类名 Tailwind 扫描不到
      'has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-primary',
      'has-[[data-slot=input-group-control]:focus-visible]:ring-offset-2 has-[[data-slot=input-group-control]:focus-visible]:ring-offset-background',
      'has-[[aria-invalid=true]]:border-destructive'
    ],
    text: [
      'flex items-center gap-1.5 text-muted-foreground',
      '[&_svg]:pointer-events-none [&_svg:not([class*=size-])]:size-1em'
    ],
    textarea: 'min-h-16 resize-none field-sizing-content'
  },
  variants: {
    align: {
      'block-end': { addon: 'order-last basis-full justify-start' },
      'block-start': { addon: 'order-first basis-full justify-start' },
      'inline-end': { addon: 'order-1' },
      'inline-start': { addon: '-order-1' }
    },
    size: {
      '2xl': {
        addon: 'gap-3',
        root: [
          'min-h-12 text-xl',
          '[&>[data-slot=input-group-control]]:px-4 [&>textarea]:py-3',
          '[&>[data-align=inline-start]]:ps-4 [&>[data-align=inline-end]]:pe-4 [&>[data-align^=block]]:p-4'
        ]
      },
      lg: {
        addon: 'gap-2.5',
        root: [
          'min-h-9 text-base',
          '[&>[data-slot=input-group-control]]:px-3 [&>textarea]:py-2.5',
          '[&>[data-align=inline-start]]:ps-3 [&>[data-align=inline-end]]:pe-3 [&>[data-align^=block]]:p-3'
        ]
      },
      md: {
        addon: 'gap-2',
        root: [
          'min-h-8 text-sm',
          '[&>[data-slot=input-group-control]]:px-2.5 [&>textarea]:py-2',
          '[&>[data-align=inline-start]]:ps-2.5 [&>[data-align=inline-end]]:pe-2.5 [&>[data-align^=block]]:p-2.5'
        ]
      },
      sm: {
        addon: 'gap-1.5',
        root: [
          'min-h-7 text-xs',
          '[&>[data-slot=input-group-control]]:px-2 [&>textarea]:py-1.5',
          '[&>[data-align=inline-start]]:ps-2 [&>[data-align=inline-end]]:pe-2 [&>[data-align^=block]]:p-2'
        ]
      },
      xl: {
        addon: 'gap-3',
        root: [
          'min-h-10 text-lg',
          '[&>[data-slot=input-group-control]]:px-3.5 [&>textarea]:py-3',
          '[&>[data-align=inline-start]]:ps-3.5 [&>[data-align=inline-end]]:pe-3.5 [&>[data-align^=block]]:p-3.5'
        ]
      },
      xs: {
        addon: 'gap-1',
        root: [
          'min-h-6 text-2xs',
          '[&>[data-slot=input-group-control]]:px-1.5 [&>textarea]:py-1',
          '[&>[data-align=inline-start]]:ps-1.5 [&>[data-align=inline-end]]:pe-1.5 [&>[data-align^=block]]:p-1.5'
        ]
      }
    }
  }
});

export type InputGroupAddonAlign = NonNullable<VariantProps<typeof inputGroupVariants>['align']>;
