import { cn } from '@skyroc/utils';
import { Close as _Close } from 'radix-ui/dialog';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import { ButtonIcon } from '../button';
import { dialogVariants } from './dialog-variants';
import type { DialogCloseProps } from './types';

const DialogClose = forwardRef<ComponentRef<typeof _Close>, DialogCloseProps>((props, ref) => {
  const { children, className, component: Close = _Close, size, ...rest } = props;

  const { close } = dialogVariants({ size });

  const mergedClass = cn(close(), className);
  // Only the default icon needs a name; custom children supply their own.
  // 仅默认图标需要补充名称，自定义 children 由其自身提供
  const defaultLabel = children ? undefined : 'Close';

  return (
    <Close
      aria-label={defaultLabel}
      {...rest}
      asChild
      className={children ? (className as string) : mergedClass}
      data-slot="dialog-close"
      ref={ref}
    >
      {children || (
        <ButtonIcon
          icon="lucide:x"
          size={size}
        />
      )}
    </Close>
  );
});

DialogClose.displayName = 'DialogClose';

export default DialogClose;
