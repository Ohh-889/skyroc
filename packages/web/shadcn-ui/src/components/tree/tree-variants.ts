import { tv } from 'tailwind-variants';

export const treeVariants = tv({
  slots: {
    root: [],
    item: [''],
    itemIndicator: [
      'flex items-center justify-center',
      'shrink-0',
      'transition-transform duration-200',
      'data-[expanded]:rotate-90'
    ],
    virtualContainer: ['relative overflow-auto'],
    virtualContent: ['relative']
  },
  // No default size: without `size`, the tree inherits the surrounding font size.
  // 不设默认尺寸：未传 `size` 时，树沿用外层字号。
  variants: {
    size: {
      '2xl': { root: 'text-xl' },
      lg: { root: 'text-base' },
      md: { root: 'text-sm' },
      sm: { root: 'text-xs' },
      xl: { root: 'text-lg' },
      xs: { root: 'text-2xs' }
    }
  }
});

/** Default content of a `Tree` node. / `Tree` 节点的默认内容。 */
export const treeItemContentVariants = tv({
  base: [
    'flex size-full items-center gap-2 rounded-md py-2 transition-colors duration-150',
    'hover:bg-muted data-[selected]:bg-primary/10 data-[selected]:text-primary'
  ],
  variants: {
    size: {
      '2xl': 'gap-3.5 py-3.5',
      lg: 'gap-2.5 py-2.5',
      md: 'gap-2 py-2',
      sm: 'gap-1.5 py-1.5',
      xl: 'gap-3 py-3',
      xs: 'gap-1 py-1'
    }
  }
});

export type TreeSlots = keyof typeof treeVariants.slots;

export function getIndentStyle(level: number, indentSize: number = 16): React.CSSProperties {
  return { paddingLeft: `${(level - 1) * indentSize}px` };
}
