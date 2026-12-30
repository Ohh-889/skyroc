import { cn } from '@skyroc/utils';
import { Close } from 'radix-ui/dialog';
import type { RefAttributes } from 'react';
import { Button } from '../button';
import { dialogVariants } from './dialog-variants';
import type { DialogFooterProps } from './types';

const DialogFooter = (props: DialogFooterProps & RefAttributes<HTMLDivElement>) => {
  const { children, className, closeText = 'Close', ref, showCloseButton = false, size, ...rest } = props;

  const { footer } = dialogVariants({ size });

  const mergedClass = cn(footer(), className);
  return (
    <footer
      {...rest}
      className={mergedClass}
      data-slot="dialog-footer"
      ref={ref}
    >
      {children}

      {showCloseButton ? (
        <Close asChild>
          <Button
            size={size}
            variant="outline"
          >
            {closeText}
          </Button>
        </Close>
      ) : null}
    </footer>
  );
};

DialogFooter.displayName = 'DialogFooter';

export default DialogFooter;
