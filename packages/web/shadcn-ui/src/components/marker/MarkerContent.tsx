import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { markerVariants } from './marker-variants';
import type { MarkerContentProps } from './types';

const MarkerContent = forwardRef<HTMLSpanElement, MarkerContentProps>((props, ref) => {
  const { className, ...rest } = props;

  const { content } = markerVariants();

  const mergedCls = cn(content(), className);

  return (
    <span
      {...rest}
      className={mergedCls}
      data-slot="marker-content"
      ref={ref}
    />
  );
});

MarkerContent.displayName = 'MarkerContent';

export default MarkerContent;
