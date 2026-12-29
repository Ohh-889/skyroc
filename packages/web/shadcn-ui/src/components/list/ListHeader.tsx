import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { listVariants } from './list-variants';
import type { ListHeaderProps } from './types';

export const ListHeader = forwardRef<HTMLDivElement, ListHeaderProps>((props, ref) => {
  const { className, ...rest } = props;

  const { header } = listVariants();

  return (
    <div
      className={cn(header(), className)}
      data-slot="list-header"
      ref={ref}
      {...rest}
    />
  );
});

ListHeader.displayName = 'ListHeader';
