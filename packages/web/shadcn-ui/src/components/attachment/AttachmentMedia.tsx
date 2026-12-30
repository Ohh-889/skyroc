import { cn } from '@skyroc/utils';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentMediaProps } from './types';

const AttachmentMedia = (props: AttachmentMediaProps) => {
  const { className, ref, size, variant = 'icon', ...rest } = props;

  const { media } = attachmentVariants({ mediaVariant: variant, size });

  const mergedCls = cn(media(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="attachment-media"
      data-variant={variant}
      ref={ref}
    />
  );
};

AttachmentMedia.displayName = 'AttachmentMedia';

export default AttachmentMedia;
