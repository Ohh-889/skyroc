import { cn } from '@skyroc/utils';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockHeaderProps } from './types';

const CodeBlockHeader = (props: CodeBlockHeaderProps) => {
  const { className, ref, ...rest } = props;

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
};

CodeBlockHeader.displayName = 'CodeBlockHeader';

export default CodeBlockHeader;
