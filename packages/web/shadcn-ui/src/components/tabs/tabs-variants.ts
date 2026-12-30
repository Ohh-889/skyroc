import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

export const tabsVariants = tv({
  compoundVariants: [
    { class: { content: 'mt-1.5', indicatorRoot: 'py-0.75' }, orientation: 'horizontal', size: 'xs' },
    { class: { content: 'ms-1.5', indicatorRoot: 'px-0.75' }, orientation: 'vertical', size: 'xs' },
    { class: { content: 'mt-1.75', indicatorRoot: 'py-1' }, orientation: 'horizontal', size: 'sm' },
    { class: { content: 'ms-1.75', indicatorRoot: 'px-1' }, orientation: 'vertical', size: 'sm' },
    { class: { content: 'mt-2', indicatorRoot: 'py-1' }, orientation: 'horizontal', size: 'md' },
    { class: { content: 'ms-2', indicatorRoot: 'px-1' }, orientation: 'vertical', size: 'md' },
    { class: { content: 'mt-2.5', indicatorRoot: 'py-1.125' }, orientation: 'horizontal', size: 'lg' },
    { class: { content: 'ms-2.5', indicatorRoot: 'px-1.125' }, orientation: 'vertical', size: 'lg' },
    { class: { content: 'mt-3', indicatorRoot: 'py-1.25' }, orientation: 'horizontal', size: 'xl' },
    { class: { content: 'ms-3', indicatorRoot: 'px-1.25' }, orientation: 'vertical', size: 'xl' },
    { class: { content: 'mt-3.5', indicatorRoot: 'py-1.5' }, orientation: 'horizontal', size: '2xl' },
    { class: { content: 'ms-3.5', indicatorRoot: 'px-1.5' }, orientation: 'vertical', size: '2xl' },
    // Line type horizontal
    {
      class: {
        indicator: '-bottom-[2px] h-[2px] w-full ',
        list: 'border-b-[2px] border-border bg-transparent rounded-none',
        trigger: 'rounded-none data-[state=active]:text-primary data-[state=active]:font-bold'
      },
      orientation: 'horizontal',
      type: 'line'
    },
    // Line type vertical
    {
      class: {
        indicator: '-start-[2px] h-full w-[2px] ',
        list: 'border-s-[2px] border-border bg-transparent rounded-none',
        trigger: 'rounded-none data-[state=active]:text-primary data-[state=active]:font-bold'
      },
      orientation: 'vertical',
      type: 'line'
    },
    // Pill type without the sliding indicator: the active trigger draws its own background
    // 不使用滑动指示器的 pill：由激活的 trigger 自己绘制背景
    {
      class: {
        trigger: 'data-[state=active]:bg-background data-[state=active]:shadow'
      },
      enableIndicator: false,
      type: 'pill'
    },
    // Line type without the sliding indicator: the active trigger draws its own line over the list border.
    // Radix sets data-orientation on every trigger.
    // 不使用滑动指示器的 line：由激活的 trigger 自己在列表边框上画线，data-orientation 由 Radix 写在每个 trigger 上
    {
      class: {
        trigger: [
          `after:absolute after:bg-primary after:opacity-0 after:transition-opacity after:content-[''] data-[state=active]:after:opacity-100`,
          'data-[orientation=horizontal]:after:inset-x-0 data-[orientation=horizontal]:after:h-[2px] data-[orientation=horizontal]:after:bottom-[calc(-2px-var(--skyroc-tabs-list-padding,0px))]',
          'data-[orientation=vertical]:after:inset-y-0 data-[orientation=vertical]:after:w-[2px] data-[orientation=vertical]:after:start-[calc(-2px-var(--skyroc-tabs-list-padding,0px))]'
        ]
      },
      enableIndicator: false,
      type: 'line'
    }
  ],
  defaultVariants: {
    size: 'md',
    orientation: 'horizontal',
    shape: 'square',
    fill: 'auto',
    enableIndicator: true,
    type: 'pill'
  },
  slots: {
    content: `flex-grow min-w-0 self-stretch data-[state=inactive]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-primary`,
    indicator: `size-full`,
    indicatorRoot: `absolute top-0 left-0 z-2 transition-all duration-300`,
    list: 'relative inline-flex justify-center items-center bg-muted text-muted-foreground',
    root: `flex`,
    trigger: [
      `relative z-3 inline-flex items-center cursor-pointer justify-center flex-1 whitespace-nowrap rounded-md font-medium ease-in transition-all duration-200`,
      `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-primary`,
      `enabled:data-[state=inactive]:hover:text-foreground`,
      `data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start`,
      `[&_svg]:pointer-events-none [&_svg]:shrink-0`,
      `disabled:cursor-not-allowed disabled:opacity-50`
    ]
  },
  variants: {
    enableIndicator: {
      false: {}
    },
    fill: {
      auto: {
        root: `items-start`
      },
      full: {
        root: `items-stretch`
      }
    },
    shape: {
      square: {
        list: 'rounded-md',
        indicator: 'rounded-md'
      },
      rounded: {
        list: 'rounded-full',
        indicator: 'rounded-full'
      }
    },
    type: {
      pill: {
        indicator: 'bg-background shadow',
        trigger: 'data-[state=active]:text-foreground'
      },
      line: {
        indicator: 'absolute  rounded-1 bg-primary '
      }
    },
    orientation: {
      horizontal: {
        indicatorRoot: `h-full w-[var(--skyroc-tabs-indicator-size)] translate-x-[var(--skyroc-tabs-indicator-position)]`,
        root: `flex-col`
      },
      vertical: {
        indicatorRoot: `w-full h-[var(--skyroc-tabs-indicator-size)] translate-y-[var(--skyroc-tabs-indicator-position)]`,
        list: `flex-col`
      }
    },
    size: {
      '2xl': {
        list: `p-1.5 [--skyroc-tabs-list-padding:0.375rem]`,
        root: 'text-xl',
        trigger: `gap-4 px-6 py-1.5 [&_svg:not([class*=size-])]:size-6`
      },
      lg: {
        list: `p-1.125 [--skyroc-tabs-list-padding:0.28125rem]`,
        root: 'text-base',
        trigger: `gap-2.5 px-4 py-1.125 [&_svg:not([class*=size-])]:size-4.5`
      },
      md: {
        list: `p-1 [--skyroc-tabs-list-padding:0.25rem]`,
        root: 'text-sm',
        trigger: `gap-2 px-3 py-1 [&_svg:not([class*=size-])]:size-4`
      },
      sm: {
        list: `p-0.875 [--skyroc-tabs-list-padding:0.21875rem]`,
        root: 'text-xs',
        trigger: `gap-1.5 px-2 py-1 [&_svg:not([class*=size-])]:size-3.5`
      },
      xl: {
        list: `p-1.25 [--skyroc-tabs-list-padding:0.3125rem]`,
        root: 'text-lg',
        trigger: `gap-3 px-5 py-1.25 [&_svg:not([class*=size-])]:size-5`
      },
      xs: {
        list: `p-0.75 [--skyroc-tabs-list-padding:0.1875rem]`,
        root: 'text-2xs',
        trigger: `gap-1 px-1.5 py-0.75 [&_svg:not([class*=size-])]:size-3`
      }
    }
  }
});

export type TabsSlots = keyof typeof tabsVariants.slots;
export type TabsProps = VariantProps<typeof tabsVariants>;
export type TabsFill = NonNullable<TabsProps['fill']>;
export type TabsType = NonNullable<TabsProps['type']>;
