'use client';

import { Spinner } from '@skyroc/web-ui';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const SpinnerSize = () => {
  return (
    <div className="flex flex-wrap items-end gap-6">
      {sizes.map(size => (
        <div
          className="flex flex-col items-center gap-2"
          key={size}
        >
          <Spinner size={size} />

          <span className="text-muted-foreground text-xs">{size}</span>
        </div>
      ))}
    </div>
  );
};

export default SpinnerSize;
