import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { listVariants } from './list-variants';
import type { ListFooterProps } from './types';

export const ListFooter = forwardRef<HTMLDivElement, ListFooterProps>((props, ref) => {
  const { className, ...rest } = props;

  const { footer } = listVariants();

  return (
    <div
      className={cn(footer(), className)}
      data-slot="list-footer"
      ref={ref}
      {...rest}
    />
  );
});

ListFooter.displayName = 'ListFooter';
