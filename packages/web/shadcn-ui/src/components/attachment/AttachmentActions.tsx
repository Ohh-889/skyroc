import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentActionsProps } from './types';

const AttachmentActions = forwardRef<HTMLDivElement, AttachmentActionsProps>((props, ref) => {
  const { className, ...rest } = props;

  const { actions } = attachmentVariants();

  const mergedCls = cn(actions(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="attachment-actions"
      ref={ref}
    />
  );
});

AttachmentActions.displayName = 'AttachmentActions';

export default AttachmentActions;
