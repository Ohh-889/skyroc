import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockHeaderProps } from './types';

const CodeBlockHeader = forwardRef<HTMLDivElement, CodeBlockHeaderProps>((props, ref) => {
  const { className, ...rest } = props;

  const { header } = codeBlockVariants();

  const mergedCls = cn(header(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="code-block-header"
      ref={ref}
    />
  );
});

CodeBlockHeader.displayName = 'CodeBlockHeader';

export default CodeBlockHeader;
