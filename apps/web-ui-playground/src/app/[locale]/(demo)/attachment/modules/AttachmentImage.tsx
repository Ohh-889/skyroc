'use client';

import { Attachment, AttachmentTrigger } from '@skyroc/web-ui';
import Image from 'next/image';

const IMAGES = [
  {
    alt: '共享办公区',
    name: 'studio.jpg',
    size: '820 KB',
    src: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop&q=80'
  },
  {
    alt: '窗边的办公桌',
    name: 'desk.jpg',
    size: '1.1 MB',
    src: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=900&auto=format&fit=crop&q=80'
  },
  {
    alt: '开放式办公室',
    name: 'office.jpg',
    size: '940 KB',
    src: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=900&auto=format&fit=crop&q=80'
  }
];

const AttachmentImage = () => {
  return (
    <div className="flex flex-wrap gap-3">
      {IMAGES.map(image => (
        <Attachment
          description={`JPG · ${image.size}`}
          key={image.name}
          media={
            <Image
              alt={image.alt}
              height={102}
              src={image.src}
              width={102}
            />
          }
          mediaVariant="image"
          orientation="vertical"
          title={image.name}
        >
          <AttachmentTrigger asChild>
            <a
              aria-label={`在新标签页打开 ${image.name}`}
              href={image.src}
              rel="noreferrer"
              target="_blank"
            />
          </AttachmentTrigger>
        </Attachment>
      ))}
    </div>
  );
};

export default AttachmentImage;
