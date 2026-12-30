import { cn } from '@skyroc/utils';
import { markerVariants } from './marker-variants';
import type { MarkerIconProps } from './types';

const MarkerIcon = (props: MarkerIconProps) => {
  const { className, ref, ...rest } = props;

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
};

MarkerIcon.displayName = 'MarkerIcon';

export default MarkerIcon;
