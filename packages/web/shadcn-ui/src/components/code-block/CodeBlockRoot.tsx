import { cn } from '@skyroc/utils';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockRootProps } from './types';

const CodeBlockRoot = (props: CodeBlockRootProps) => {
  const { className, ref, size, variant = 'default', ...rest } = props;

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
};

CodeBlockRoot.displayName = 'CodeBlockRoot';

export default CodeBlockRoot;
