import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

export const drawerVariants = tv({
  defaultVariants: {
    side: 'right',
    size: 'md'
  },
  slots: {
    // Extends to the panel edges so the scrollbar sits on the edge and focus rings are not clipped at the sides.
    // 延伸到面板边缘，让滚动条贴边，且两侧的焦点环不被裁剪
    body: `grow`,
    // Padding must match the dialog sizes, because Dialog's footer and close button are positioned against it.
    // 内边距需与 Dialog 各尺寸一致，共用的页脚和关闭按钮依赖它定位
    content: [
      `fixed z-50 flex flex-col justify-between items-stretch border-border bg-background shadow-lg outline-none transition ease-in-out`,
      `data-[state=open]:animate-in data-[state=open]:duration-500`,
      `data-[state=closed]:animate-out data-[state=closed]:duration-300`
    ]
  },
  variants: {
    scrollable: {
      true: {
        body: `overflow-auto`
      }
    },
    side: {
      bottom: {
        content: `inset-x-0 bottom-0 max-h-[calc(100dvh-2rem)] rounded-t-[14px] border-t data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom`
      },
      left: {
        content: `inset-y-0 left-0 h-full w-3/4 border-r data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left sm:max-w-sm`
      },
      right: {
        content: `inset-y-0 right-0 h-full w-3/4 border-l data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right sm:max-w-sm`
      },
      top: {
        content: `inset-x-0 top-0 max-h-[calc(100dvh-2rem)] rounded-b-[14px] border-b data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top`
      }
    },
    size: {
      '2xl': {
        body: `-mx-7 px-7`,
        content: `gap-y-7 p-7 text-xl`
      },
      lg: {
        body: `-mx-5 px-5`,
        content: `gap-y-5 p-5 text-base`
      },
      md: {
        body: `-mx-4 px-4`,
        content: `gap-y-4 p-4 text-sm`
      },
      sm: {
        body: `-mx-3 px-3`,
        content: `gap-y-3 p-3 text-xs`
      },
      xl: {
        body: `-mx-6 px-6`,
        content: `gap-y-6 p-6 text-lg`
      },
      xs: {
        body: `-mx-2 px-2`,
        content: `gap-y-2 p-2 text-2xs`
      }
    }
  }
});

type DrawerVariants = VariantProps<typeof drawerVariants>;

export type DrawerSide = NonNullable<DrawerVariants['side']>;
