'use client';

import { AttachmentGroup } from '@skyroc/web-ui';
import type { AttachmentProps } from '@skyroc/web-ui';
import { FileCode, FileSpreadsheet, FileText } from 'lucide-react';
import Image from 'next/image';

const ITEMS: AttachmentProps[] = [
  {
    description: 'PDF · 1.4 MB',
    media: <FileText />,
    title: 'brief.pdf'
  },
  {
    description: 'JPG · 820 KB',
    media: (
      <Image
        alt="共享办公区"
        height={40}
        src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop&q=80"
        width={40}
      />
    ),
    mediaVariant: 'image',
    title: 'studio.jpg'
  },
  {
    description: 'CSV · 18 KB',
    media: <FileSpreadsheet />,
    title: 'customers.csv'
  },
  {
    description: 'TSX · 12 KB',
    media: <FileCode />,
    title: 'render.tsx'
  }
];

const AttachmentGroupDemo = () => {
  return (
    <AttachmentGroup
      aria-label="项目附件"
      className="max-w-md"
      items={ITEMS}
      role="group"
      tabIndex={0}
    />
  );
};

export default AttachmentGroupDemo;
