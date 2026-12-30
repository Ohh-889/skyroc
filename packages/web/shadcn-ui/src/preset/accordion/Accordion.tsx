'use client';

import type { Root } from 'radix-ui/accordion';
import type { ComponentRef, RefAttributes } from 'react';
import AccordionUI from '../../components/accordion/AccordionUI';
import type { AccordionProps } from '../../components/accordion/types';
import { useComponentConfig } from '../config-provider/context';

const Accordion = (props: AccordionProps & RefAttributes<ComponentRef<typeof Root>>) => {
  const config = useComponentConfig('accordion');

  const mergedProps = {
    ...config,
    ...props
  };

  return <AccordionUI {...mergedProps} />;
};

Accordion.displayName = 'Accordion';

export default Accordion;
