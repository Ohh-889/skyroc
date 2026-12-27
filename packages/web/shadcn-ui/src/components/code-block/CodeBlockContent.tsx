import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { codeBlockVariants } from './code-block-variants';
import CodeBlockLine from './CodeBlockLine';
import type { CodeBlockContentProps } from './types';

const CodeBlockContent = forwardRef<HTMLPreElement, CodeBlockContentProps>((props, ref) => {
  const { children, className, lineNumbers = false, startLine = 1, style, tabIndex = 0, wrap = false, ...rest } = props;

  const { code, content } = codeBlockVariants();

  const mergedCls = cn(content(), className);

  // Only numbered text is split into lines; otherwise a string stays one text node, which is cheap while streaming.
  // 只有显示行号时才拆行，否则字符串保持为单个文本节点，流式输出时开销更小
  const lines = lineNumbers && typeof children === 'string' ? children.replace(/\n$/, '').split('\n') : null;

  return (
    <pre
      {...rest}
      className={mergedCls}
      data-numbered={lineNumbers || undefined}
      data-slot="code-block-content"
      data-wrap={wrap || undefined}
      dir="ltr"
      ref={ref}
      style={{ counterReset: `line ${startLine - 1}`, ...style }}
      tabIndex={tabIndex}
    >
      <code
        className={code()}
        data-slot="code-block-code"
      >
        {lines ? lines.map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>) : children}
      </code>
    </pre>
  );
});

CodeBlockContent.displayName = 'CodeBlockContent';

export default CodeBlockContent;
