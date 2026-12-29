'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { listVariants } from './list-variants';
import type { ListDescriptionProps } from './types';

export const ListDescription = (props: ListDescriptionProps) => {
  const { asChild, children, className, size, ...rest } = props;

  const Comp = asChild ? Slot : 'p';

  const { description } = listVariants({ size });

  return (
    <Comp
      className={cn(description(), className)}
      data-slot="list-description"
      {...rest}
    >
      {children}
    </Comp>
  );
};

ListDescription.displayName = 'ListDescription';
