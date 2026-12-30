import { Close } from 'radix-ui/dialog';
import { Button, type ButtonProps } from '../button';

const DialogAction = (props: ButtonProps) => {
  return (
    <Close asChild>
      <Button
        data-slot="dialog-action"
        {...props}
      />
    </Close>
  );
};

DialogAction.displayName = 'DialogAction';

export default DialogAction;
