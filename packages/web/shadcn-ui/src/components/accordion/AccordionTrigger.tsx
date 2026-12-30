import { cn } from '@skyroc/utils';
import { ChevronDown } from 'lucide-react';
import { Trigger } from 'radix-ui/accordion';
import { Slot } from 'radix-ui/slot';
import type { ComponentRef, RefAttributes } from 'react';
import { isValidElement } from 'react';
import { accordionVariants } from './accordion-variants';
import type { AccordionTriggerProps } from './types';

const AccordionTrigger = (props: AccordionTriggerProps & RefAttributes<ComponentRef<typeof Trigger>>) => {
  const { children, className, classNames, icon, leading, ref, size, trailing, ...rest } = props;

  const { trigger, triggerIcon, triggerLeadingIcon } = accordionVariants({ size });

  const mergedCls = cn(trigger(), className);

  const leadingIcon = cn(triggerLeadingIcon(), classNames?.triggerLeadingIcon);

  const iconCls = cn(triggerIcon(), classNames?.triggerIcon);

  const iconNode = icon || <ChevronDown />;

  return (
    <Trigger
      className={mergedCls}
      data-slot="accordion-trigger"
      ref={ref}
      {...rest}
    >
      {leading ? (
        <Slot className={leadingIcon}>{isValidElement(leading) ? leading : <span>{leading}</span>}</Slot>
      ) : null}
      {children}
      {trailing}
      <Slot className={iconCls}>{isValidElement(iconNode) ? iconNode : <span>{iconNode}</span>}</Slot>
    </Trigger>
  );
};
AccordionTrigger.displayName = Trigger.displayName;

export default AccordionTrigger;
