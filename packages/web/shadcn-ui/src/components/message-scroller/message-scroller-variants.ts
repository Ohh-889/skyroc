import { tv } from 'tailwind-variants';

export const messageScrollerVariants = tv({
  defaultVariants: {
    size: 'md'
  },
  slots: {
    // Slides out toward its edge while there is nothing to scroll to in that direction.
    // 该方向没有可滚动内容时，向所在边缘滑出并隐藏
    button: [
      'absolute start-1/2 z-10 -translate-x-1/2 rtl:translate-x-1/2',
      'data-[direction=end]:bottom-4 data-[direction=start]:top-4',
      'data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0',
      'data-[direction=end]:data-[active=false]:translate-y-full',
      'data-[direction=start]:data-[active=false]:-translate-y-full',
      'data-[direction=start]:[&_svg]:rotate-180',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4'
    ],
    content: 'flex h-max min-h-full flex-col',
    // content-visibility also clips painting; the margin keeps focus rings and overlapping reactions visible.
    // content-visibility 会裁剪超出部分，留出余量以免焦点环和压边的表情回应被裁掉
    item: [
      'min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]',
      '[overflow-clip-margin:--spacing(5)]'
    ],
    root: [
      'group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden',
      'has-[>[data-slot=message-scroller-viewport]:focus-visible]:ring-2',
      'has-[>[data-slot=message-scroller-viewport]:focus-visible]:ring-primary'
    ],
    // Hidden until the opening position is applied, so a server-rendered transcript does not jump.
    // 初始滚动位置生效前保持隐藏，避免服务端渲染的消息列表跳动
    viewport: [
      'size-full min-h-0 min-w-0 overflow-y-auto overscroll-contain contain-content outline-none',
      '[scrollbar-gutter:stable] [scrollbar-width:thin] data-pending-scroll:invisible',
      'data-[scrollable~=end]:mask-b-from-[calc(100%-2rem)]'
    ]
  },
  variants: {
    size: {
      '2xl': { content: 'gap-10' },
      lg: { content: 'gap-7' },
      md: { content: 'gap-6' },
      sm: { content: 'gap-5' },
      xl: { content: 'gap-8' },
      xs: { content: 'gap-4' }
    }
  }
});

export type MessageScrollerSlots = keyof typeof messageScrollerVariants.slots;
