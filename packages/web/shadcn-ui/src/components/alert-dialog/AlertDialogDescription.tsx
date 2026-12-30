import { cn } from '@skyroc/utils';
import { Description } from 'radix-ui/alert-dialog';
import type { ComponentRef, RefAttributes } from 'react';
import { dialogVariants } from './alert-dialog-variants';
import type { AlertDialogDescriptionProps } from './types';

const AlertDialogDescription = (
  props: AlertDialogDescriptionProps & RefAttributes<ComponentRef<typeof Description>>
) => {
  const { className, ref, size, ...rest } = props;

  const { description } = dialogVariants({ size });

  const mergedClass = cn(description(), className);
  return (
    <Description
      className={mergedClass}
      data-slot="alert-dialog-description"
      {...rest}
      ref={ref}
    />
  );
};

AlertDialogDescription.displayName = 'AlertDialogDescription';

export default AlertDialogDescription;
