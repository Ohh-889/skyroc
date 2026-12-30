import { cn } from '@skyroc/utils';
import { Overlay } from 'radix-ui/alert-dialog';
import type { ComponentRef, RefAttributes } from 'react';
import { dialogVariants } from './alert-dialog-variants';
import type { AlertDialogOverlayProps } from './types';

const AlertDialogOverlay = (props: AlertDialogOverlayProps & RefAttributes<ComponentRef<typeof Overlay>>) => {
  const { className, ref, size, ...rest } = props;

  const { overlay } = dialogVariants({ size });

  const mergedClass = cn(overlay(), className);
  return (
    <Overlay
      className={mergedClass}
      data-slot="alert-dialog-overlay"
      {...rest}
      ref={ref}
    />
  );
};

AlertDialogOverlay.displayName = 'AlertDialogOverlay';

export default AlertDialogOverlay;
