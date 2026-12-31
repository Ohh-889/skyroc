'use client';

import { Empty } from '@skyroc/web-ui';
import { Inbox } from 'lucide-react';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const EmptySize = () => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {sizes.map(size => (
        <Empty
          className="border"
          description="Nothing to show here."
          key={size}
          media={<Inbox />}
          mediaVariant="icon"
          size={size}
          title={`Size ${size}`}
        />
      ))}
    </div>
  );
};

export default EmptySize;
