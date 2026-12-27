'use client';

import CodeBlockLine from './CodeBlockLine';
import type { CodeBlockHighlightProps } from './types';
import { useHighlightedCode } from './use-highlighted-code';

const CodeBlockHighlight = (props: CodeBlockHighlightProps) => {
  const { code, language } = props;

  const lines = useHighlightedCode(code, language);

  return lines.map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>);
};

CodeBlockHighlight.displayName = 'CodeBlockHighlight';

export default CodeBlockHighlight;
