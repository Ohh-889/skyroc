'use client';

import { forwardRef } from 'react';
import AttachmentUI from '../../components/attachment/AttachmentUI';
import type { AttachmentProps } from '../../components/attachment/types';
import { useComponentConfig } from '../config-provider/context';

const Attachment = forwardRef<HTMLDivElement, AttachmentProps>((props, ref) => {
  const config = useComponentConfig('attachment');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <AttachmentUI
      {...mergedProps}
      ref={ref}
    />
  );
});

Attachment.displayName = 'Attachment';

export default Attachment;
