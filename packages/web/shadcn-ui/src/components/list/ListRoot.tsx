import { cn } from '@skyroc/utils';
import { listVariants } from './list-variants';
import type { ListRootProps } from './types';

export const ListRoot = (props: ListRootProps) => {
  const { children, className, ref, size, ...rest } = props;

  const { root } = listVariants({ size });

  return (
    <ul
      className={cn(root(), className)}
      data-slot="list-root"
      ref={ref}
      {...rest}
    >
      {children}
    </ul>
  );
};

ListRoot.displayName = 'ListRoot';
