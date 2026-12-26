import { cn } from '@skyroc/utils';
import { Content } from 'radix-ui/alert-dialog';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { dialogVariants } from './alert-dialog-variants';
import type { AlertDialogContentProps } from './types';

const AlertDialogContent = forwardRef<ComponentRef<typeof Content>, AlertDialogContentProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { content } = dialogVariants({ size });

  const mergedClass = cn(content(), className);
  return (
    <Content
      className={mergedClass}
      data-slot="alert-dialog-content"
      {...rest}
      ref={ref}
    />
  );
});

AlertDialogContent.displayName = 'AlertDialogContent';

export default AlertDialogContent;
