'use client';

import CodeBlockUI from '../../components/code-block/CodeBlockUI';
import type { CodeBlockProps } from '../../components/code-block/types';
import { useComponentConfig } from '../config-provider/context';

const CodeBlock = (props: CodeBlockProps) => {
  const config = useComponentConfig('codeBlock');

  const mergedProps = {
    ...config,
    ...props
  };

  return <CodeBlockUI {...mergedProps} />;
};

CodeBlock.displayName = 'CodeBlock';

export default CodeBlock;
