'use client';

import { CodeBlock } from '@skyroc/web-ui';

const OUTPUT = `\u001B[32mPASS\u001B[0m button.test.tsx
\u001B[31mFAIL\u001B[0m select.test.tsx
\u001B[33mTests: 1 failed, 24 passed\u001B[0m`;

const CodeBlockTerminal = () => {
  return (
    <div className="flex flex-col gap-4">
      <CodeBlock
        code={OUTPUT}
        language="ansi"
        title="Terminal"
      />
      <CodeBlock
        code={'Error: Cannot find module "./config"\n    at load (server.js:12:9)'}
        title="Build failed"
        variant="destructive"
      />
    </div>
  );
};

export default CodeBlockTerminal;
