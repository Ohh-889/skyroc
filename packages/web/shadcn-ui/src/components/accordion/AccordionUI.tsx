'use client';

import type { Root } from 'radix-ui/accordion';
import type { ComponentRef, RefAttributes } from 'react';
import AccordionContent from './AccordionContent';
import AccordionHeader from './AccordionHeader';
import AccordionItem from './AccordionItem';
import AccordionRoot from './AccordionRoot';
import AccordionTrigger from './AccordionTrigger';
import type { AccordionProps } from './types';

const AccordionUI = (props: AccordionProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const {
    className,
    classNames,
    contentProps,
    dir,
    headerProps,
    itemProps,
    items,
    ref,
    size,
    triggerIcon,
    triggerLeading,
    triggerProps,
    triggerTrailing,
    ...rest
  } = props;

  return (
    <AccordionRoot
      className={className || classNames?.root}
      dir={dir}
      ref={ref}
      size={size}
      {...rest}
    >
      {items.map(item => (
        <AccordionItem
          className={classNames?.item}
          dir={dir}
          disabled={item.disabled}
          key={item.value}
          value={item.value}
          {...itemProps}
        >
          <AccordionHeader
            className={classNames?.header}
            dir={dir}
            {...headerProps}
          >
            <AccordionTrigger
              className={classNames?.trigger}
              classNames={classNames}
              dir={dir}
              icon={triggerIcon}
              leading={item.leading || triggerLeading}
              size={size}
              trailing={item.trailing || triggerTrailing}
              {...triggerProps}
            >
              {item.title}
            </AccordionTrigger>
          </AccordionHeader>

          <AccordionContent
            className={classNames?.content}
            dir={dir}
            size={size}
            {...contentProps}
          >
            {item.children}
          </AccordionContent>
        </AccordionItem>
      ))}
    </AccordionRoot>
  );
};
AccordionUI.displayName = 'AccordionUI';

export default AccordionUI;
