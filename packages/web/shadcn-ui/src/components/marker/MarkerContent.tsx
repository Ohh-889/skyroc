import { cn } from '@skyroc/utils';
import { markerVariants } from './marker-variants';
import type { MarkerContentProps } from './types';

const MarkerContent = (props: MarkerContentProps) => {
  const { className, ref, ...rest } = props;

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
};

MarkerContent.displayName = 'MarkerContent';

export default MarkerContent;
