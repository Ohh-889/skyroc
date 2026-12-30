import { cn } from '@skyroc/utils';
import type { RefAttributes } from 'react';
import { cardVariants } from './card-variants';
import type { CardRootProps } from './types';

export const CardRoot = (props: CardRootProps & RefAttributes<HTMLDivElement>) => {
  const { className, ref, size, split, ...rest } = props;

  const { root } = cardVariants({ size, split });

  const mergedCls = cn(root(), className);

  return (
    <div
      className={mergedCls}
      data-slot="card-root"
      {...rest}
      ref={ref}
    />
  );
};

CardRoot.displayName = 'CardRoot';
