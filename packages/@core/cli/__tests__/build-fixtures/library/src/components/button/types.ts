import type { ComponentProps } from 'react';
import type { ButtonShape, ButtonSlots } from './button-variants';

type Styled<T> = Omit<T, 'className'> & {
  /** CSS class */
  className?: string;
};

/** A button. */
export interface ButtonProps extends Styled<ComponentProps<'button'>> {
  classNames?: Partial<Record<ButtonSlots, string>>;
  /** Shape (e.g., circle, pill). */
  shape?: ButtonShape;
  loading?: boolean;
  /** Not in the README */
  secret?: boolean;
}

export interface ButtonIconProps extends ButtonProps {
  icon: string;
}
