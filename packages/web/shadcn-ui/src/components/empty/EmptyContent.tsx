import { cn } from '@skyroc/utils';
import { emptyVariants } from './empty-variants';
import type { EmptyContentProps } from './types';

const EmptyContent = (props: EmptyContentProps) => {
  const { className, ref, size, ...rest } = props;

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
};

EmptyContent.displayName = 'EmptyContent';

export default EmptyContent;
