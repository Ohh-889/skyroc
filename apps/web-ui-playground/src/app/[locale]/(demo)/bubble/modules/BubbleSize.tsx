'use client';

import { Bubble } from '@skyroc/web-ui';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const BubbleSize = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-3">
      {SIZES.map(size => (
        <Bubble
          key={size}
          size={size}
          variant="tinted"
        >
          {size} · 收到邀请
        </Bubble>
      ))}
    </div>
  );
};

export default BubbleSize;
