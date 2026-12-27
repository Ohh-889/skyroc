import { cn } from '@skyroc/utils';
import { forwardRef } from 'react';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockRootProps } from './types';

const CodeBlockRoot = forwardRef<HTMLDivElement, CodeBlockRootProps>((props, ref) => {
  const { className, size, variant = 'default', ...rest } = props;

  const { root } = codeBlockVariants({ size, variant });

  const mergedCls = cn(root(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="code-block-root"
      data-variant={variant}
      ref={ref}
    />
  );
});

CodeBlockRoot.displayName = 'CodeBlockRoot';

export default CodeBlockRoot;
