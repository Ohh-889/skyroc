import { cn } from '@skyroc/utils';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockFooterProps } from './types';

const CodeBlockFooter = (props: CodeBlockFooterProps) => {
  const { className, ref, ...rest } = props;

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
};

CodeBlockFooter.displayName = 'CodeBlockFooter';

export default CodeBlockFooter;
