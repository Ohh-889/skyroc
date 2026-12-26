import { cn } from '@skyroc/utils';
import { Header } from 'radix-ui/accordion';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { accordionVariants } from './accordion-variants';
import type { AccordionHeaderProps } from './types';

const AccordionHeader = forwardRef<ComponentRef<typeof Header>, AccordionHeaderProps>((props, ref) => {
  const { className, ...rest } = props;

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
});
AccordionHeader.displayName = Header.displayName;

export default AccordionHeader;
