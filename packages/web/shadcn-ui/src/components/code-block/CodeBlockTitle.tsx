import { cn } from '@skyroc/utils';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockTitleProps } from './types';

const CodeBlockTitle = (props: CodeBlockTitleProps) => {
  const { className, ref, ...rest } = props;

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
};

CodeBlockTitle.displayName = 'CodeBlockTitle';

export default CodeBlockTitle;
