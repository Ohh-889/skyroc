'use client';

import { CodeBlock } from '@skyroc/web-ui';

const CODE = `function useCounter(initial = 0) {
  const [count, setCount] = useState(initial);

  return { count, increase: () => setCount(count + 1) };
}`;

const CodeBlockLineNumbers = () => {
  return (
    <CodeBlock
      code={CODE}
      language="ts"
      lineNumbers
      startLine={98}
      title="use-counter.ts"
    />
  );
};

export default CodeBlockLineNumbers;
