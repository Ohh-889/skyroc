'use client';

import { CodeBlock } from '@skyroc/web-ui';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

const CodeBlockSize = () => {
  return (
    <div className="flex flex-col gap-4">
      {SIZES.map(size => (
        <CodeBlock
          code="const answer = 42;"
          key={size}
          language="ts"
          size={size}
          title={size}
        />
      ))}
    </div>
  );
};

export default CodeBlockSize;
