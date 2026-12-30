'use client';

import type { Content } from 'radix-ui/dialog';
import type { ComponentRef, RefAttributes } from 'react';
import DialogUI from '../../components/dialog/DialogUI';
import type { DialogProps } from '../../components/dialog/types';
import { useComponentConfig } from '../config-provider/context';

const Dialog = (props: DialogProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const config = useComponentConfig('dialog');

  const mergedProps = {
    ...config,
    ...props
  };

  return <DialogUI {...mergedProps} />;
};

Dialog.displayName = 'Dialog';

export default Dialog;
