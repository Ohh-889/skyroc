import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { emptyVariants } from './empty-variants';
import type { EmptyContentProps } from './types';

const EmptyContent = forwardRef<HTMLDivElement, EmptyContentProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { content } = emptyVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="empty-content"
      ref={ref}
    />
  );
});

EmptyContent.displayName = 'EmptyContent';

export default EmptyContent;
