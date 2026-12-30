import { cn } from '@skyroc/utils';
import type { RefAttributes } from 'react';
import { cardVariants } from './card-variants';
import type { CardTitleRootProps } from './types';

export const CardTitleRoot = (props: CardTitleRootProps & RefAttributes<HTMLDivElement>) => {
  const { children, className, leading, ref, size, trailing, ...rest } = props;

  const { titleRoot } = cardVariants({ size });

  const mergedCls = cn(titleRoot(), className);

  return (
    <div
      className={mergedCls}
      data-slot="card-title-root"
      {...rest}
      ref={ref}
    >
      {leading}
      {children}
      {trailing}
    </div>
  );
};

CardTitleRoot.displayName = 'CardTitleRoot';
