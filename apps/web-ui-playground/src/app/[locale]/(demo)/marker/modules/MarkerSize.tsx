'use client';

import { Marker } from '@skyroc/web-ui';
import { Search } from 'lucide-react';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const MarkerSize = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-3">
      {SIZES.map(size => (
        <Marker
          icon={<Search />}
          key={size}
          size={size}
        >
          {size} · 已浏览 4 个文件
        </Marker>
      ))}
    </div>
  );
};

export default MarkerSize;
