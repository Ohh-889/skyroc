import { tv } from 'tailwind-variants';

export const spinnerVariants = tv({
  base: 'shrink-0 animate-spin',
  defaultVariants: {
    size: 'md'
  },
  variants: {
    size: {
      '2xl': 'size-7',
      lg: 'size-5',
      md: 'size-4',
      sm: 'size-3.5',
      xl: 'size-6',
      xs: 'size-3'
    }
  }
});
