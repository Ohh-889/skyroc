'use client';

import { CodeBlock } from '@skyroc/web-ui';

const CODE = `interface User {
  name: string;
}

// 返回问候语
function greet(user: User) {
  return \`Hello, \${user.name}!\`;
}`;

const CodeBlockBasic = () => {
  return (
    <CodeBlock
      code={CODE}
      language="ts"
      title="greet.ts"
    />
  );
};

export default CodeBlockBasic;
