import { cn } from '@skyroc/utils';
import { Children, forwardRef } from 'react';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockLineProps } from './types';

const CodeBlockLine = forwardRef<HTMLSpanElement, CodeBlockLineProps>((props, ref) => {
  const { children, className, variant = 'default', ...rest } = props;

  const { line } = codeBlockVariants({ lineVariant: variant });

  const mergedCls = cn(line(), className);

  // An empty line holds a newline, so copying a selection keeps blank lines.
  // 空行放一个换行符，复制选区时才不会丢掉空行
  const isEmpty = Children.toArray(children).every(child => child === '');

  return (
    <span
      {...rest}
      className={mergedCls}
      data-slot="code-block-line"
      data-variant={variant}
      ref={ref}
    >
      <span className="min-w-0">{isEmpty ? '\n' : children}</span>
    </span>
  );
});

CodeBlockLine.displayName = 'CodeBlockLine';

export default CodeBlockLine;
