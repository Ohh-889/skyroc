'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { listVariants } from './list-variants';
import type { ListTitleProps } from './types';

export const ListTitle = (props: ListTitleProps) => {
  const { asChild, children, className, size, ...rest } = props;

  const Comp = asChild ? Slot : 'h3';

  const { title } = listVariants({ size });

  return (
    <Comp
      className={cn(title(), className)}
      data-slot="list-title"
      {...rest}
    >
      {children}
    </Comp>
  );
};
