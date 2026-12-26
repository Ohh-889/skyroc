import { tv } from 'tailwind-variants';

export const avatarVariants = tv({
  defaultVariants: {
    size: 'md'
  },
  slots: {
    badge: [
      'absolute end-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full select-none',
      'bg-primary text-primary-foreground ring-2 ring-background'
    ],
    fallback: 'flex justify-center items-center size-full rounded-full bg-muted font-medium',
    group: 'flex rtl:space-x-reverse [&>*]:ring-2 [&>*]:ring-background',
    groupCount: [
      'relative flex shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground font-medium',
      // 通过 asChild 渲染为按钮或链接时的交互样式
      '[&:is(a,button)]:cursor-pointer [&:is(a,button)]:transition-colors [&:is(a,button)]:hover:text-foreground',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
    ],
    image: 'aspect-square size-full rounded-full object-cover',
    // 不加 overflow-hidden：圆形裁切交给 image / fallback 自身的 rounded-full，否则右下角的 badge 会被裁掉
    root: 'relative flex shrink-0 rounded-full'
  },
  variants: {
    size: {
      '2xl': {
        badge: 'size-4 [&>svg]:size-3',
        fallback: 'text-xl',
        group: '-space-x-4',
        groupCount: 'size-16 text-xl',
        root: 'size-16'
      },
      lg: {
        badge: 'size-3 [&>svg]:size-2',
        fallback: 'text-base',
        group: '-space-x-3',
        groupCount: 'size-12 text-base',
        root: 'size-12'
      },
      md: {
        badge: 'size-2.5 [&>svg]:size-2',
        fallback: 'text-sm',
        group: '-space-x-2.5',
        groupCount: 'size-10 text-sm',
        root: 'size-10'
      },
      sm: {
        badge: 'size-2 [&>svg]:hidden',
        fallback: 'text-xs',
        group: '-space-x-2',
        groupCount: 'size-8 text-xs',
        root: 'size-8'
      },
      xl: {
        badge: 'size-3.5 [&>svg]:size-2.5',
        fallback: 'text-lg',
        group: '-space-x-3.5',
        groupCount: 'size-14 text-lg',
        root: 'size-14'
      },
      xs: {
        badge: 'size-1.5 [&>svg]:hidden',
        fallback: 'text-2xs',
        group: '-space-x-1.5',
        groupCount: 'size-6 text-2xs',
        root: 'size-6'
      }
    }
  }
});

export type AvatarSlots = keyof typeof avatarVariants.slots;
