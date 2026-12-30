import { cn } from '@skyroc/utils';
import type { RefAttributes } from 'react';
import { cardVariants } from './card-variants';
import type { CardHeaderProps } from './types';

export const CardHeader = (props: CardHeaderProps & RefAttributes<HTMLDivElement>) => {
  const { className, ref, size, ...rest } = props;

  const { header } = cardVariants({ size });

  const mergedCls = cn(header(), className);

  return (
    <div
      className={mergedCls}
      data-slot="card-header"
      {...rest}
      ref={ref}
    />
  );
};

CardHeader.displayName = 'CardHeader';
