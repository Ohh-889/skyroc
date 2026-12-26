import { cn } from '@skyroc/utils';
import { Cancel } from 'radix-ui/alert-dialog';
import { forwardRef } from 'react';
import { Button, type ButtonProps } from '../button';
import { ALERT_DIALOG_BUTTON_CLASS } from './alert-dialog-variants';

const AlertDialogCancel = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { className, variant = 'plain', ...rest } = props;

  return (
    <Cancel asChild>
      <Button
        className={cn(ALERT_DIALOG_BUTTON_CLASS, !rest.size && 'h-auto min-h-8 px-2.5 py-1', className)}
        data-slot="alert-dialog-cancel"
        ref={ref}
        shadow="none"
        variant={variant}
        {...rest}
      />
    </Cancel>
  );
});

AlertDialogCancel.displayName = 'AlertDialogCancel';

export default AlertDialogCancel;
