'use client';

import { cn } from '@skyroc/utils';
import { Slot } from 'radix-ui/slot';
import { forwardRef } from 'react';
import { attachmentVariants } from './attachment-variants';
import type { AttachmentTriggerProps } from './types';

const AttachmentTrigger = forwardRef<HTMLButtonElement, AttachmentTriggerProps>((props, ref) => {
  const { asChild, className, type = 'button', ...rest } = props;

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
});

AttachmentTrigger.displayName = 'AttachmentTrigger';

export default AttachmentTrigger;
