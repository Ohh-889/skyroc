import { cn } from '@skyroc/utils';
import { listVariants } from './list-variants';
import type { ListActionsProps } from './types';

export const ListActions = (props: ListActionsProps) => {
  const { className, ref, ...rest } = props;

  const { actions } = listVariants();

  return (
    <div
      className={cn(actions(), className)}
      data-slot="list-actions"
      ref={ref}
      {...rest}
    />
  );
};

ListActions.displayName = 'ListActions';
