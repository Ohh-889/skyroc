'use client';

import { forwardRef } from 'react';
import CodeBlockUI from '../../components/code-block/CodeBlockUI';
import type { CodeBlockProps } from '../../components/code-block/types';
import { useComponentConfig } from '../config-provider/context';

const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>((props, ref) => {
  const config = useComponentConfig('codeBlock');

  const mergedProps = {
    ...config,
    ...props
  };

  return (
    <CodeBlockUI
      {...mergedProps}
      ref={ref}
    />
  );
});

CodeBlock.displayName = 'CodeBlock';

export default CodeBlock;
