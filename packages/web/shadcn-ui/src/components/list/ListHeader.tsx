import { cn } from '@skyroc/utils';
import { listVariants } from './list-variants';
import type { ListHeaderProps } from './types';

export const ListHeader = (props: ListHeaderProps) => {
  const { className, ref, ...rest } = props;

  const { header } = listVariants();

  return (
    <div
      className={cn(header(), className)}
      data-slot="list-header"
      ref={ref}
      {...rest}
    />
  );
};

ListHeader.displayName = 'ListHeader';
