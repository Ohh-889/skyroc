import { cn } from '@skyroc/utils';
import { Loader2 } from 'lucide-react';
import { forwardRef } from 'react';
import { spinnerVariants } from './spinner-variants';
import type { SpinnerProps } from './types';

const SpinnerUI = forwardRef<SVGSVGElement, SpinnerProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const mergedCls = cn(spinnerVariants({ size }), className);

  return (
    <Loader2
      aria-label="Loading"
      role="status"
      {...rest}
      className={mergedCls}
      data-slot="spinner"
      ref={ref}
    />
  );
});

SpinnerUI.displayName = 'SpinnerUI';

export default SpinnerUI;
