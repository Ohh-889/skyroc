'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentTriggerProps } from './types';

const AttachmentTrigger = (props: AttachmentTriggerProps) => {
  const { asChild, className, ref, type = 'button', ...rest } = props;

  const Comp = asChild ? Slot : 'button';

  const { trigger } = attachmentVariants();

  const mergedCls = cn(trigger(), className);

  return (
    <Comp
      {...rest}
      className={mergedCls}
      data-slot="attachment-trigger"
      ref={ref}
      type={asChild ? undefined : type}
    />
  );
};

AttachmentTrigger.displayName = 'AttachmentTrigger';

export default AttachmentTrigger;
