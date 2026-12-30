'use client';

import { cn } from '@skyroc/utils';
import type { ComponentRef, RefAttributes } from 'react';
import SwitchRoot from './SwitchRoot';
import SwitchThumb from './SwitchThumb';
import type { SwitchProps } from './types';

const SwitchUI = (props: SwitchProps & RefAttributes<ComponentRef<typeof SwitchRoot>>) => {
  const { children, className, classNames, ref, shape, size, ...rest } = props;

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
};

SwitchUI.displayName = 'SwitchUI';

export default SwitchUI;
