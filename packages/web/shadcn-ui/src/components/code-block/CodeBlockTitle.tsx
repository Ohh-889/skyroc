import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockTitleProps } from './types';

const CodeBlockTitle = forwardRef<HTMLDivElement, CodeBlockTitleProps>((props, ref) => {
  const { className, ...rest } = props;

  const { title } = codeBlockVariants();

  const mergedCls = cn(title(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="code-block-title"
      ref={ref}
    />
  );
});

CodeBlockTitle.displayName = 'CodeBlockTitle';

export default CodeBlockTitle;
