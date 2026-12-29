import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

/**
 * `variant` and `size` are set on the root only. The content reads the variant through `group/marker`, and icons
 * without their own size follow the root.
 *
 * `variant` 与 `size` 只设置在 root 上：内容通过 `group/marker` 读取外观，未指定尺寸的图标跟随 root 的尺寸。
 */
export const markerVariants = tv({
  defaultVariants: {
    size: 'md',
    variant: 'default'
  },
  slots: {
    content: [
      'min-w-0 wrap-break-word',
      'group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:max-w-full',
      'group-data-[variant=separator]/marker:text-center',
      '[&>a]:underline [&>a]:underline-offset-3 [&>a:hover]:text-foreground'
    ],
    icon: 'flex shrink-0 items-center justify-center',
    root: [
      'group/marker relative flex w-full items-center text-start text-muted-foreground [&_svg]:shrink-0',
      // Interactive styles when rendered as a button or link through asChild
      // 通过 asChild 渲染为按钮或链接时的交互样式
      '[&:is(button,a)]:cursor-pointer [&:is(button,a)]:rounded-sm [&:is(button,a)]:transition-colors',
      '[&:is(button,a)]:outline-none [&:is(button,a)]:hover:text-foreground',
      '[&:is(button,a)]:focus-visible:ring-2 [&:is(button,a)]:focus-visible:ring-primary',
      '[&:is(a)]:underline [&:is(a)]:underline-offset-3'
    ]
  },
  variants: {
    size: {
      '2xl': { root: 'min-h-7 gap-3 text-xl [&_svg:not([class*=size-])]:size-7' },
      lg: { root: 'min-h-5 gap-2.25 text-base [&_svg:not([class*=size-])]:size-5' },
      md: { root: 'min-h-4 gap-2 text-sm [&_svg:not([class*=size-])]:size-4' },
      sm: { root: 'min-h-3.5 gap-1.75 text-xs [&_svg:not([class*=size-])]:size-3.5' },
      xl: { root: 'min-h-6 gap-2.5 text-lg [&_svg:not([class*=size-])]:size-6' },
      xs: { root: 'min-h-3 gap-1.5 text-2xs [&_svg:not([class*=size-])]:size-3' }
    },
    variant: {
      border: { root: 'border-b border-border pb-2' },
      default: { root: '' },
      separator: {
        root: [
          'before:me-1 before:h-px before:min-w-0 before:flex-1 before:bg-border',
          'after:ms-1 after:h-px after:min-w-0 after:flex-1 after:bg-border'
        ]
      }
    }
  }
});

export type MarkerSlots = keyof typeof markerVariants.slots;

export type MarkerVariant = NonNullable<VariantProps<typeof markerVariants>['variant']>;
