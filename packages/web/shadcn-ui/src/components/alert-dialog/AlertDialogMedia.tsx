import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { dialogVariants } from './alert-dialog-variants';
import type { AlertDialogMediaProps } from './types';

const AlertDialogMedia = forwardRef<HTMLDivElement, AlertDialogMediaProps>((props, ref) => {
  const { className, size, ...rest } = props;

  const { media } = dialogVariants({ size });

  const mergedClass = cn(media(), className);
  return (
    <div
      className={mergedClass}
      data-slot="alert-dialog-media"
      {...rest}
      ref={ref}
    />
  );
});

AlertDialogMedia.displayName = 'AlertDialogMedia';

export default AlertDialogMedia;
