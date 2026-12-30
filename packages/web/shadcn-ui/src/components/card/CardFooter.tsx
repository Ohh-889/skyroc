import { cn } from '@skyroc/utils';
import type { RefAttributes } from 'react';
import { cardVariants } from './card-variants';
import type { CardFooterProps } from './types';

export const CardFooter = (props: CardFooterProps & RefAttributes<HTMLDivElement>) => {
  const { className, ref, size, ...rest } = props;

  const { footer } = cardVariants({ size });

  const mergedCls = cn(footer(), className);

  return (
    <div
      className={mergedCls}
      data-slot="card-footer"
      {...rest}
      ref={ref}
    />
  );
};

CardFooter.displayName = 'CardFooter';
