import { cn } from '@skyroc/utils';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentActionsProps } from './types';

const AttachmentActions = (props: AttachmentActionsProps) => {
  const { className, ref, ...rest } = props;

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
};

AttachmentActions.displayName = 'AttachmentActions';

export default AttachmentActions;
