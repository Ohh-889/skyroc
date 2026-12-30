import { cn } from '@skyroc/utils';
import { Overlay as _Overlay } from 'radix-ui/dialog';
import type { ComponentRef, RefAttributes } from 'react';
import { dialogVariants } from './dialog-variants';
import type { DialogOverlayProps } from './types';

const DialogOverlay = (props: DialogOverlayProps & RefAttributes<ComponentRef<typeof _Overlay>>) => {
  const { className, component: Overlay = _Overlay, ref, size, ...rest } = props;

  const { overlay } = dialogVariants({ size });

  const mergedClass = cn(overlay(), className);
  return (
    <Overlay
      {...rest}
      className={mergedClass}
      data-slot="dialog-overlay"
      ref={ref}
    />
  );
};

DialogOverlay.displayName = 'DialogOverlay';

export default DialogOverlay;
