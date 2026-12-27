import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { attachmentVariants } from './attachment-variants';
import AttachmentUI from './AttachmentUI';
import type { AttachmentGroupProps } from './types';

const AttachmentGroup = forwardRef<HTMLDivElement, AttachmentGroupProps>((props, ref) => {
  const { children, className, items, ...rest } = props;

  const { group } = attachmentVariants();

  const mergedCls = cn(group(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="attachment-group"
      ref={ref}
    >
      {items?.map(({ key, ...item }, index) => (
        <AttachmentUI
          key={key ?? index}
          {...item}
        />
      ))}

      {children}
    </div>
  );
});

AttachmentGroup.displayName = 'AttachmentGroup';

export default AttachmentGroup;
