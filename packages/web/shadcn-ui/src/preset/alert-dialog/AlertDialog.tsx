'use client';

import type { Content } from 'radix-ui/alert-dialog';
import type { ComponentRef, RefAttributes } from 'react';
import AlertDialogUI from '../../components/alert-dialog/AlertDialogUI';
import type { AlertDialogProps } from '../../components/alert-dialog/types';
import { useComponentConfig } from '../config-provider/context';

const AlertDialog = (props: AlertDialogProps & RefAttributes<ComponentRef<typeof Content>>) => {
  const config = useComponentConfig('alertDialog');

  const mergedProps = {
    ...config,
    ...props
  };

  return <AlertDialogUI {...mergedProps} />;
};

AlertDialog.displayName = 'AlertDialog';

export default AlertDialog;
