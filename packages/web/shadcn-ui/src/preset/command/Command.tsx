'use client';

import type { ComponentRef, RefAttributes } from 'react';
import CommandUI from '../../components/command/CommandUI';
import type { CommandProps } from '../../components/command/types';
import { useComponentConfig } from '../config-provider/context';

const Command = (props: CommandProps & RefAttributes<ComponentRef<typeof CommandUI>>) => {
  const config = useComponentConfig('command');

  const mergedProps = {
    ...config,
    ...props
  };

  return <CommandUI {...mergedProps} />;
};

Command.displayName = 'Command';

export default Command;
