import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { listVariants } from './list-variants';
import type { ListActionsProps } from './types';

export const ListActions = forwardRef<HTMLDivElement, ListActionsProps>((props, ref) => {
  const { className, ...rest } = props;

  const { actions } = listVariants();

  return (
    <div
      className={cn(actions(), className)}
      data-slot="list-actions"
      ref={ref}
      {...rest}
    />
  );
});

ListActions.displayName = 'ListActions';
