import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockFooterProps } from './types';

const CodeBlockFooter = forwardRef<HTMLDivElement, CodeBlockFooterProps>((props, ref) => {
  const { className, ...rest } = props;

  const { footer } = codeBlockVariants();

  const mergedCls = cn(footer(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="code-block-footer"
      ref={ref}
    />
  );
});

CodeBlockFooter.displayName = 'CodeBlockFooter';

export default CodeBlockFooter;
