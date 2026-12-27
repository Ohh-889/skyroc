import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { emptyVariants } from './empty-variants';
import type { EmptyRootProps } from './types';

const EmptyRoot = forwardRef<HTMLDivElement, EmptyRootProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { root } = emptyVariants({ size });

  const mergedCls = cn(root(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="empty-root"
      ref={ref}
    />
  );
});

EmptyRoot.displayName = 'EmptyRoot';

export default EmptyRoot;
