import { cn } from '@skyroc/utils';
import { Loader2 } from 'lucide-react';
import type { RefAttributes } from 'react';
import { spinnerVariants } from './spinner-variants';
import type { SpinnerProps } from './types';

const SpinnerUI = (props: SpinnerProps & RefAttributes<SVGSVGElement>) => {
  const { className, ref, size, ...rest } = props;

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
};

SpinnerUI.displayName = 'SpinnerUI';

export default SpinnerUI;
