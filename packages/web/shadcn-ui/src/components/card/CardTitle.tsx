import { cn } from '@skyroc/utils';
import type { RefAttributes } from 'react';
import { cardVariants } from './card-variants';
import type { CardTitleProps } from './types';

export const CardTitle = (props: CardTitleProps & RefAttributes<HTMLDivElement>) => {
  const { className, ref, size, ...rest } = props;

  const { title } = cardVariants({ size });

  const mergedCls = cn(title(), className);

  return (
    <div
      className={mergedCls}
      data-slot="card-title"
      {...rest}
      ref={ref}
    />
  );
};

CardTitle.displayName = 'CardTitle';
