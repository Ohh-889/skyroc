import { tv } from 'tailwind-variants';
import type { VariantProps } from 'tailwind-variants';

export const buttonVariants = tv({
  slots: { root: '', icon: '' },
  variants: { shape: { auto: '', circle: '' }, block: { true: '' } },
  defaultVariants: { shape: 'auto' }
});

export type ButtonShape = NonNullable<VariantProps<typeof buttonVariants>['shape']>;

export type ButtonSlots = keyof typeof buttonVariants.slots;
