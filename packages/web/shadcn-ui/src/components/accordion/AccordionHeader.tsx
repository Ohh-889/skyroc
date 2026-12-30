import { cn } from '@skyroc/utils';
import { Header } from 'radix-ui/accordion';
import type { ComponentRef, RefAttributes } from 'react';
import { accordionVariants } from './accordion-variants';
import type { AccordionHeaderProps } from './types';

const AccordionHeader = (props: AccordionHeaderProps & RefAttributes<ComponentRef<typeof Header>>) => {
  const { className, ref, ...rest } = props;

  const { header } = accordionVariants();

  const mergedCls = cn(header(), className);

  return (
    <Header
      className={mergedCls}
      data-slot="accordion-header"
      ref={ref}
      {...rest}
    />
  );
};
AccordionHeader.displayName = Header.displayName;

export default AccordionHeader;
