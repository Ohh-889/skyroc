'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { forwardRef } from 'react';
import { listVariants } from './list-variants';
import type { ListItemProps } from './types';

export const ListItem = forwardRef<HTMLLIElement, ListItemProps>((props, ref) => {
  const { asChild, children, className, size, variant, ...rest } = props;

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
});

ListItem.displayName = 'ListItem';
