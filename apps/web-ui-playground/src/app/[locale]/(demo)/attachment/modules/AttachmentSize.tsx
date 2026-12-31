'use client';

import { Attachment } from '@skyroc/web-ui';
import { FileText } from 'lucide-react';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const AttachmentSize = () => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map(size => (
        <Attachment
          description="PDF · 2.4 MB"
          key={size}
          media={<FileText />}
          size={size}
          title={`report-${size}.pdf`}
        />
      ))}
    </div>
  );
};

export default AttachmentSize;
