import { cn } from '@skyroc/utils';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentRootProps } from './types';

const AttachmentRoot = (props: AttachmentRootProps) => {
  const { className, orientation = 'horizontal', ref, size, state = 'done', ...rest } = props;

  const { root } = attachmentVariants({ orientation, size });

  const mergedCls = cn(root(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-orientation={orientation}
      data-slot="attachment-root"
      data-state={state}
      ref={ref}
    />
  );
};

AttachmentRoot.displayName = 'AttachmentRoot';

export default AttachmentRoot;
