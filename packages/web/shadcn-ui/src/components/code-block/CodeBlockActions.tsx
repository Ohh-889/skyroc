import { cn } from '@skyroc/utils';
import { codeBlockVariants } from './code-block-variants';
import type { CodeBlockActionsProps } from './types';

const CodeBlockActions = (props: CodeBlockActionsProps) => {
  const { className, ref, ...rest } = props;

  const { actions } = codeBlockVariants();

  const mergedCls = cn(actions(), className);

  return (
    <div
      {...rest}
      className={mergedCls}
      data-slot="code-block-actions"
      ref={ref}
    />
  );
};

CodeBlockActions.displayName = 'CodeBlockActions';

export default CodeBlockActions;
