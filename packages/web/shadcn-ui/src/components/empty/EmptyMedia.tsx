import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { emptyVariants } from './empty-variants';
import type { EmptyMediaProps } from './types';

const EmptyMedia = forwardRef<HTMLDivElement, EmptyMediaProps>((props, ref) => {
  const { className, size, variant = 'default', ...rest } = props;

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
});

EmptyMedia.displayName = 'EmptyMedia';

export default EmptyMedia;
