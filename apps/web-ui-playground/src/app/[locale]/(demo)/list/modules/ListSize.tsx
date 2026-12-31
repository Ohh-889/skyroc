'use client';

import { List, ListMedia } from '@skyroc/web-ui';
import { BadgeCheck, ChevronRight } from 'lucide-react';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const ListSize = () => {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      {SIZES.map(size => (
        <List
          aria-label={`Size ${size}`}
          items={[{ description: 'Your profile has been verified.', title: `Size ${size}` }]}
          key={size}
          leading={
            <ListMedia
              size={size}
              variant="icon"
            >
              <BadgeCheck />
            </ListMedia>
          }
          size={size}
          trailing={<ChevronRight className="size-4 shrink-0" />}
          variant="outline"
        />
      ))}
    </div>
  );
};

export default ListSize;
