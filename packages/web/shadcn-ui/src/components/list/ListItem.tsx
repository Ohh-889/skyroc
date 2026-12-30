'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { listVariants } from './list-variants';
import type { ListItemProps } from './types';

export const ListItem = (props: ListItemProps) => {
  const { asChild, children, className, ref, size, variant, ...rest } = props;

  const Comp = asChild ? Slot : 'li';

  const { item } = listVariants({ size, variant });

  return (
    <Comp
      className={cn(item(), className)}
      data-slot="list-item"
      data-variant={variant}
      ref={ref}
      {...rest}
    >
      {children}
    </Comp>
  );
};

ListItem.displayName = 'ListItem';
