import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentContentProps } from './types';

const AttachmentContent = forwardRef<HTMLDivElement, AttachmentContentProps>((props, ref) => {
  const { className, ...rest } = props;

  const { content } = attachmentVariants();

  const mergedCls = cn(content(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="attachment-content"
      ref={ref}
    />
  );
});

AttachmentContent.displayName = 'AttachmentContent';

export default AttachmentContent;
