import { cn } from '@skyroc/utils';
import { emptyVariants } from './empty-variants';
import type { EmptyDescriptionProps } from './types';

const EmptyDescription = (props: EmptyDescriptionProps) => {
  const { className, ref, size, ...rest } = props;

  const { description } = emptyVariants({ size });

  const mergedCls = cn(description(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="empty-description"
      ref={ref}
    />
  );
};

EmptyDescription.displayName = 'EmptyDescription';

export default EmptyDescription;
