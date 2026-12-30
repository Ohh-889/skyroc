import { cn } from '@skyroc/utils';
import { Content } from 'radix-ui/accordion';
import type { ComponentRef, RefAttributes } from 'react';
import { accordionVariants } from './accordion-variants';
import type { AccordionContentProps } from './types';

const AccordionContent = (props: AccordionContentProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const { className, ref, size, ...rest } = props;

  const { content } = accordionVariants({ size });

  const mergedCls = cn(content(), className);

  return (
    <Content
      className={mergedCls}
      data-slot="accordion-content"
      ref={ref}
      {...rest}
    />
  );
};
AccordionContent.displayName = Content.displayName;

export default AccordionContent;
