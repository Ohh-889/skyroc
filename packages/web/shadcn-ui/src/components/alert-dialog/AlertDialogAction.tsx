import { cn } from '@skyroc/utils';
import { Action } from 'radix-ui/alert-dialog';
import { forwardRef } from 'react';
import { Button, type ButtonProps } from '../button';
import { ALERT_DIALOG_BUTTON_CLASS } from './alert-dialog-variants';

const AlertDialogAction = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const { className, ...rest } = props;

  return (
    <Action asChild>
      <Button
        className={cn(ALERT_DIALOG_BUTTON_CLASS, !rest.size && 'h-auto min-h-8 px-2.5 py-1', className)}
        data-slot="alert-dialog-action"
        ref={ref}
        shadow="none"
        {...rest}
      />
    </Action>
  );
});

AlertDialogAction.displayName = 'AlertDialogAction';

export default AlertDialogAction;
