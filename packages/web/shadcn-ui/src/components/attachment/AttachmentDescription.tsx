import { cn } from '@skyroc/utils';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentDescriptionProps } from './types';

const AttachmentDescription = (props: AttachmentDescriptionProps) => {
  const { className, ref, size, ...rest } = props;

  const { description } = attachmentVariants({ size });

  const mergedCls = cn(description(), className);

  return (
    <span
      {...rest}
      className={mergedCls}
      data-slot="attachment-description"
      ref={ref}
    />
  );
};

AttachmentDescription.displayName = 'AttachmentDescription';

export default AttachmentDescription;
