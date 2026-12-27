import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentTitleProps } from './types';

const AttachmentTitle = forwardRef<HTMLSpanElement, AttachmentTitleProps>((props, ref) => {
  const { className, ...rest } = props;

  const { title } = attachmentVariants();

  const mergedCls = cn(title(), className);

  return (
    <span
      {...rest}
      className={mergedCls}
      data-slot="attachment-title"
      ref={ref}
    />
  );
});

AttachmentTitle.displayName = 'AttachmentTitle';

export default AttachmentTitle;
