'use client';

import { CodeBlock, CodeBlockLine } from '@skyroc/web-ui';

const CodeBlockDiff = () => {
  return (
    <CodeBlock
      code="const pageSize = 20;"
      lineNumbers
      title="config.ts"
    >
      <CodeBlockLine>const page = 1;</CodeBlockLine>
      <CodeBlockLine variant="removed">const pageSize = 10;</CodeBlockLine>
      <CodeBlockLine variant="added">const pageSize = 20;</CodeBlockLine>
      <CodeBlockLine />
      <CodeBlockLine variant="highlighted">loadUsers(pageSize);</CodeBlockLine>
    </CodeBlock>
  );
};

export default CodeBlockDiff;
