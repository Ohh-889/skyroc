import { cn } from '@skyroc/utils';
import type { RefAttributes } from 'react';
import { cardVariants } from './card-variants';
import type { CardContentProps } from './types';

export const CardContent = (props: CardContentProps & RefAttributes<HTMLDivElement>) => {
  const { className, ref, scrollable, size, ...rest } = props;

  const { content } = cardVariants({ scrollable, size });

  const mergedCls = cn(content(), className);

  return (
    <div
      className={mergedCls}
      data-slot="card-content"
      {...rest}
      ref={ref}
    />
  );
};

CardContent.displayName = 'CardContent';
