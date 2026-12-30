'use client';

import AttachmentUI from '../../components/attachment/AttachmentUI';
import type { AttachmentProps } from '../../components/attachment/types';
import { useComponentConfig } from '../config-provider/context';

const Attachment = (props: AttachmentProps) => {
  const config = useComponentConfig('attachment');

  const mergedProps = {
    ...config,
    ...props
  };

  return <AttachmentUI {...mergedProps} />;
};

Attachment.displayName = 'Attachment';

export default Attachment;
