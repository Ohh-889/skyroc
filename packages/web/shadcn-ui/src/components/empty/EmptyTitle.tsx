import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { emptyVariants } from './empty-variants';
import type { EmptyTitleProps } from './types';

const EmptyTitle = forwardRef<HTMLDivElement, EmptyTitleProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { title } = emptyVariants({ size });

  const mergedCls = cn(title(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="empty-title"
      ref={ref}
    />
  );
});

EmptyTitle.displayName = 'EmptyTitle';

export default EmptyTitle;
