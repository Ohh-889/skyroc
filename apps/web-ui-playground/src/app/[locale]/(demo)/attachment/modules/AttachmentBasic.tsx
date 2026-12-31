'use client';

import { Attachment, Button } from '@skyroc/web-ui';
import { FileText, Undo2, X } from 'lucide-react';
import { useState } from 'react';

const AttachmentBasic = () => {
  const [removed, setRemoved] = useState(false);

  if (removed) {
    return (
      <Button
        leading={<Undo2 />}
        size="sm"
        variant="outline"
        onClick={() => setRemoved(false)}
      >
        恢复附件
      </Button>
    );
  }

  return (
    <Attachment
      actions={[
        {
          'aria-label': '移除 sales-report.pdf',
          children: <X />,
          onClick: () => setRemoved(true)
        }
      ]}
      description="PDF · 2.4 MB"
      media={<FileText />}
      title="sales-report.pdf"
    />
  );
};

export default AttachmentBasic;
