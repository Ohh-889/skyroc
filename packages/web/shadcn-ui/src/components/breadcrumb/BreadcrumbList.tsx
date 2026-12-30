import { cn } from '@skyroc/utils';
import { breadcrumbVariants } from './breadcrumb-variants';
import type { BreadcrumbListProps } from './types';

const BreadcrumbList = (props: BreadcrumbListProps) => {
  const { className, ref, size, ...rest } = props;

  const { list } = breadcrumbVariants({ size });

  const mergedCls = cn(list(), className);

  return (
    <ol
      className={mergedCls}
      data-slot="breadcrumb-list"
      ref={ref}
      {...rest}
    />
  );
};

BreadcrumbList.displayName = 'BreadcrumbList';

export default BreadcrumbList;
