'use client';

import type { Root } from 'radix-ui/scroll-area';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import ScrollAreaUI from '../../components/scroll-area/ScrollAreaUI';
import type { ScrollAreaProps } from '../../components/scroll-area/types';
import { useComponentConfig } from '../config-provider/context';

const ScrollArea = forwardRef<ComponentRef<typeof Root>, ScrollAreaProps>((props, ref) => {
  const config = useComponentConfig('scrollArea');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <ScrollAreaUI
      {...mergedProps}
      ref={ref}
    />
  );
});

ScrollArea.displayName = 'ScrollArea';

export default ScrollArea;
