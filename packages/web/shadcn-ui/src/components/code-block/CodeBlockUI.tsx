import { forwardRef } from 'react';
import CodeBlockActions from './CodeBlockActions';
import CodeBlockContent from './CodeBlockContent';
import CodeBlockCopyButton from './CodeBlockCopyButton';
import CodeBlockFooter from './CodeBlockFooter';
import CodeBlockHeader from './CodeBlockHeader';
import CodeBlockHighlight from './CodeBlockHighlight';
import CodeBlockRoot from './CodeBlockRoot';
import CodeBlockTitle from './CodeBlockTitle';
import type { CodeBlockProps } from './types';

const CodeBlockUI = forwardRef<HTMLDivElement, CodeBlockProps>((props, ref) => {
  const {
    actions,
    actionsProps,
    children,
    className,
    classNames,
    code,
    contentProps,
    copyable = true,
    copyButtonProps,
    footer,
    footerProps,
    headerProps,
    language,
    lineNumbers,
    startLine,
    title,
    titleProps,
    wrap,
    ...rest
  } = props;

  const showCopy = Boolean(copyable && code);

  const codeNode =
    language && code ? (
      <CodeBlockHighlight
        code={code}
        language={language}
      />
    ) : (
      code
    );

  const actionsNode =
    actions || showCopy ? (
      <CodeBlockActions
        className={classNames?.actions}
        {...actionsProps}
      >
        {actions}

        {showCopy ? (
          <CodeBlockCopyButton
            className={classNames?.copyButton}
            value={code ?? ''}
            {...copyButtonProps}
          />
        ) : null}
      </CodeBlockActions>
    ) : null;

  return (
    <CodeBlockRoot
      {...rest}
      className={className || classNames?.root}
      ref={ref}
    >
      {title ? (
        <CodeBlockHeader
          className={classNames?.header}
          {...headerProps}
        >
          <CodeBlockTitle
            className={classNames?.title}
            {...titleProps}
          >
            {title}
          </CodeBlockTitle>

          {actionsNode}
        </CodeBlockHeader>
      ) : (
        actionsNode
      )}

      <CodeBlockContent
        className={classNames?.content}
        lineNumbers={lineNumbers}
        startLine={startLine}
        wrap={wrap}
        {...contentProps}
      >
        {children ?? codeNode}
      </CodeBlockContent>

      {footer ? (
        <CodeBlockFooter
          className={classNames?.footer}
          {...footerProps}
        >
          {footer}
        </CodeBlockFooter>
      ) : null}
    </CodeBlockRoot>
  );
});

CodeBlockUI.displayName = 'CodeBlockUI';

export default CodeBlockUI;
