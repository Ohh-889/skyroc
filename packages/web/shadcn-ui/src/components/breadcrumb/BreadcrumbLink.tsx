import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { breadcrumbVariants } from './breadcrumb-variants';
import type { BreadcrumbLinkProps } from './types';

const BreadcrumbLink = (props: BreadcrumbLinkProps) => {
  const { asChild, className, ref, ...rest } = props;

  const Comp = asChild ? Slot : 'a';

  const { link } = breadcrumbVariants();

  const mergedCls = cn(link(), className);

  return (
    <Comp
      className={mergedCls}
      data-slot="breadcrumb-link"
      ref={ref}
      {...rest}
    />
  );
};

BreadcrumbLink.displayName = 'BreadcrumbLink';

export default BreadcrumbLink;
