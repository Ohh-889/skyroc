import { tv } from 'tailwind-variants';

/**
 * 尺寸只作用在 root 上：设置 `--cell-size` 与字号，其余槽位用 `var(--cell-size)` 和 `em` 跟随缩放。 方向一律用逻辑属性（`rounded-s` / `rounded-e`），RTL
 * 下选中区间的圆角会自动翻转。
 */
export const calendarVariants = tv({
  defaultVariants: {
    size: 'md'
  },
  slots: {
    buttonNav: 'size-[var(--cell-size)] p-0 select-none aria-disabled:opacity-50',
    captionLabel: 'font-medium select-none',
    captionLabelDropdown:
      'flex h-[var(--cell-size)] items-center gap-1 rounded-md ps-2 pe-1 [&>svg]:size-[0.875em] [&>svg]:text-muted-foreground',
    day: 'group/day relative aspect-square h-full w-full p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-e-md',
    dayButton: [
      'flex aspect-square size-auto w-full min-w-[var(--cell-size)] flex-col gap-1 p-0 text-[1em] leading-none font-normal',
      'group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-2 group-data-[focused=true]/day:ring-primary',
      'data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground',
      'data-[range-start=true]:rounded-md data-[range-start=true]:rounded-s-md data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground',
      'data-[range-end=true]:rounded-md data-[range-end=true]:rounded-e-md data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground',
      'data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground',
      '[&>span]:text-[0.75em] [&>span]:opacity-70'
    ],
    disabled: 'text-muted-foreground opacity-50',
    dropdown: 'absolute inset-0 bg-popover opacity-0',
    dropdownRoot: 'relative rounded-md border border-input has-[:focus]:ring-2 has-[:focus]:ring-primary',
    dropdowns: 'flex h-[var(--cell-size)] w-full items-center justify-center gap-1.5 font-medium',
    hidden: 'invisible',
    month: 'flex w-full flex-col gap-4',
    monthCaption: 'flex h-[var(--cell-size)] w-full items-center justify-center px-[var(--cell-size)]',
    monthGrid: 'w-full border-collapse',
    months: 'relative flex flex-col gap-4 md:flex-row',
    nav: 'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1',
    outside: 'text-muted-foreground aria-selected:text-muted-foreground',
    rangeEnd: 'rounded-e-md bg-accent',
    rangeMiddle: 'rounded-none',
    rangeStart: 'rounded-s-md bg-accent',
    root: 'w-fit bg-background',
    today: 'rounded-md bg-accent text-accent-foreground data-[selected=true]:rounded-none',
    week: 'mt-2 flex w-full',
    weekNumber: 'text-[0.8em] text-muted-foreground select-none',
    weekNumberHeader: 'w-[var(--cell-size)] select-none',
    weekday: 'flex-1 rounded-md text-[0.8em] font-normal text-muted-foreground select-none',
    weekdays: 'flex'
  },
  variants: {
    size: {
      '2xl': { root: 'p-5 text-xl [--cell-size:3rem]' },
      lg: { root: 'p-3.5 text-base [--cell-size:2.25rem]' },
      md: { root: 'p-3 text-sm [--cell-size:2rem]' },
      sm: { root: 'p-2.5 text-xs [--cell-size:1.75rem]' },
      xl: { root: 'p-4 text-lg [--cell-size:2.5rem]' },
      xs: { root: 'p-2 text-2xs [--cell-size:1.5rem]' }
    }
  }
});
