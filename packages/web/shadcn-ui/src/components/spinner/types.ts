import type { LucideProps } from 'lucide-react';
import type { StyledComponentProps } from '../../types/shared';

/**
 * Props for the Spinner component. An animated loading indicator announced to assistive technology as a status.
 * Inherits the text color, so set `text-*` to change its color (lucide's `color` prop is not supported).
 *
 * @example
 *   ```tsx
 *   <Spinner />
 *   <Spinner size="lg" className="text-primary" />
 *   ```;
 */
export interface SpinnerProps extends StyledComponentProps<Omit<LucideProps, 'color' | 'ref'>> {}
