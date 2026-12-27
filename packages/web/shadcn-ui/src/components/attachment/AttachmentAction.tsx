import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { Button } from '../button';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentActionProps } from './types';

const AttachmentAction = forwardRef<HTMLButtonElement, AttachmentActionProps>((props, ref) => {
  const {
    className,
    color = 'accent',
    shadow = 'none',
    shape = 'square',
    size = 'xs',
    type = 'button',
    variant = 'ghost',
    ...rest
  } = props;

  const { action } = attachmentVariants();

  const mergedCls = cn(action(), className);

  return (
    <Button
      {...rest}
      className={mergedCls}
      color={color}
      data-slot="attachment-action"
      ref={ref}
      shadow={shadow}
      shape={shape}
      size={size}
      type={type}
      variant={variant}
    />
  );
});

AttachmentAction.displayName = 'AttachmentAction';

export default AttachmentAction;
