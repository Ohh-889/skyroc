import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { listVariants } from './list-variants';
import type { ListMediaProps } from './types';

export const ListMedia = forwardRef<HTMLDivElement, ListMediaProps>((props, ref) => {
  const { className, size, variant, ...rest } = props;

  const { media } = listVariants({ mediaVariant: variant, size });

  return (
    <div
      className={cn(media(), className)}
      data-slot="list-media"
      data-variant={variant}
      ref={ref}
      {...rest}
    />
  );
});

ListMedia.displayName = 'ListMedia';
