import { cn } from '@skyroc/utils';
import { listVariants } from './list-variants';
import type { ListFooterProps } from './types';

export const ListFooter = (props: ListFooterProps) => {
  const { className, ref, ...rest } = props;

  const { footer } = listVariants();

  return (
    <div
      className={cn(footer(), className)}
      data-slot="list-footer"
      ref={ref}
      {...rest}
    />
  );
};

ListFooter.displayName = 'ListFooter';
