'use client';

import type { Content } from 'radix-ui/popover';
import type { ComponentRef, RefAttributes } from 'react';
import PopoverUI from '../../components/popover/PopoverUI';
import type { PopoverProps } from '../../components/popover/types';
import { useComponentConfig } from '../config-provider/context';

const Popover = (props: PopoverProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const config = useComponentConfig('popover');

  const mergedProps = {
    ...config,
    ...props
  };

  return <PopoverUI {...mergedProps} />;
};

Popover.displayName = 'Popover';

export default Popover;
