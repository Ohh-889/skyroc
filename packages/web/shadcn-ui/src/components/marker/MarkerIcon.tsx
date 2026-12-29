import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { markerVariants } from './marker-variants';
import type { MarkerIconProps } from './types';

const MarkerIcon = forwardRef<HTMLSpanElement, MarkerIconProps>((props, ref) => {
  const { className, ...rest } = props;

  const { icon } = markerVariants();

  const mergedCls = cn(icon(), className);

  return (
    <span
      aria-hidden
      {...rest}
      className={mergedCls}
      data-slot="marker-icon"
      ref={ref}
    />
  );
});

MarkerIcon.displayName = 'MarkerIcon';

export default MarkerIcon;
