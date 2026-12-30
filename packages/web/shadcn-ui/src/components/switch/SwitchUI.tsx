'use client';

import { cn } from '@skyroc/utils';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import SwitchRoot from './SwitchRoot';
import SwitchThumb from './SwitchThumb';
import type { SwitchProps } from './types';

const SwitchUI = forwardRef<ComponentRef<typeof SwitchRoot>, SwitchProps>((props, ref) => {
  const { children, className, classNames, shape, size, ...rest } = props;

  return (
    <SwitchRoot
      className={cn(className, classNames?.root)}
      ref={ref}
      shape={shape}
      size={size}
      {...rest}
    >
      <SwitchThumb
        className={classNames?.thumb}
        shape={shape}
        size={size}
      >
        {children}
      </SwitchThumb>
    </SwitchRoot>
  );
});

SwitchUI.displayName = 'SwitchUI';

export default SwitchUI;
