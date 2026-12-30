import { cn } from '@skyroc/utils';
import { Root } from 'radix-ui/accordion';
import type { ComponentRef, RefAttributes } from 'react';
import { accordionVariants } from './accordion-variants';
import type { AccordionRootProps } from './types';

const AccordionRoot = (props: AccordionRootProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const { className, ref, size, ...rest } = props;

  const { root } = accordionVariants({ size });

  const mergedCls = cn(root(), className);

  return (
    <Root
      className={mergedCls}
      data-slot="accordion-root"
      ref={ref}
      {...rest}
    />
  );
};
AccordionRoot.displayName = Root.displayName;

export default AccordionRoot;
