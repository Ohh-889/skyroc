'use client';

import type { ComponentRef, RefAttributes } from 'react';
import type SwitchRoot from '../../components/switch/SwitchRoot';
import SwitchUI from '../../components/switch/SwitchUI';
import type { SwitchProps } from '../../components/switch/types';
import { useComponentConfig } from '../config-provider/context';

const Switch = (props: SwitchProps & RefAttributes<ComponentRef<typeof SwitchRoot>>) => {
  const config = useComponentConfig('switch');

  const mergedProps = {
    ...config,
    ...props
  };

  return <SwitchUI {...mergedProps} />;
};

Switch.displayName = 'Switch';

export default Switch;
