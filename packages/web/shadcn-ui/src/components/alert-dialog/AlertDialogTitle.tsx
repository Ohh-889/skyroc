import { cn } from '@skyroc/utils';
import { Title } from 'radix-ui/alert-dialog';
import type { ComponentRef, RefAttributes } from 'react';
import { dialogVariants } from './alert-dialog-variants';
import type { AlertDialogTitleProps } from './types';

const AlertDialogTitle = (props: AlertDialogTitleProps & RefAttributes<ComponentRef<typeof Title>>) => {
  const { className, ref, size, ...rest } = props;

  const { title } = dialogVariants({ size });

  const mergedClass = cn(title(), className);
  return (
    <Title
      className={mergedClass}
      data-slot="alert-dialog-title"
      {...rest}
      ref={ref}
    />
  );
};

AlertDialogTitle.displayName = 'AlertDialogTitle';

export default AlertDialogTitle;
