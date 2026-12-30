import { cn } from '@skyroc/utils';
import { emptyVariants } from './empty-variants';
import type { EmptyRootProps } from './types';

const EmptyRoot = (props: EmptyRootProps) => {
  const { className, ref, size, ...rest } = props;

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
};

EmptyRoot.displayName = 'EmptyRoot';

export default EmptyRoot;
