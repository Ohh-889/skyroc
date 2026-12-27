import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentRootProps } from './types';

const AttachmentRoot = forwardRef<HTMLDivElement, AttachmentRootProps>((props, ref) => {
  const { className, orientation = 'horizontal', size, state = 'done', ...rest } = props;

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
});

AttachmentRoot.displayName = 'AttachmentRoot';

export default AttachmentRoot;
