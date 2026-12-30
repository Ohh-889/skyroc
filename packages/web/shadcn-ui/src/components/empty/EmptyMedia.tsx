import { cn } from '@skyroc/utils';
import { emptyVariants } from './empty-variants';
import type { EmptyMediaProps } from './types';

const EmptyMedia = (props: EmptyMediaProps) => {
  const { className, ref, size, variant = 'default', ...rest } = props;

  const { media } = emptyVariants({ mediaVariant: variant, size });

  const mergedCls = cn(media(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="empty-media"
      data-variant={variant}
      ref={ref}
    />
  );
};

EmptyMedia.displayName = 'EmptyMedia';

export default EmptyMedia;
