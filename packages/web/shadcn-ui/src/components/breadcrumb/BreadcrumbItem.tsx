import { cn } from '@skyroc/utils';
import { breadcrumbVariants } from './breadcrumb-variants';
import type { BreadcrumbItemProps } from './types';

const BreadcrumbItem = (props: BreadcrumbItemProps) => {
  const { className, ref, size, ...rest } = props;

  const { item } = breadcrumbVariants({ size });

  const mergedCls = cn(item(), className);

  return (
    <li
      className={mergedCls}
      data-slot="breadcrumb-item"
      ref={ref}
      {...rest}
    />
  );
};

BreadcrumbItem.displayName = 'BreadcrumbItem';

export default BreadcrumbItem;
