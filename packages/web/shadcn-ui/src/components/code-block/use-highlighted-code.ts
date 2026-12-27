'use client';

import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { loadHighlighter } from './highlighter';
import type { CodeHighlighter, HighlightResult } from './highlighter';

interface LoadedHighlighter {
  /** Null when the language is not supported. */
  highlighter: CodeHighlighter | null;
  /** Language the highlighter was loaded for. */
  language: string;
}

interface HighlightedLines extends HighlightResult {
  /** Highlighter that produced the lines. */
  highlighter: CodeHighlighter | null;
  /** Source text of the lines, including the last newline. */
  text: string;
}

/**
 * Highlights code with Shiki and returns one node per line, for `CodeBlockLine`. Lines are plain text while the
 * language loads, and stay so when it is not supported. While code streams in, only the new lines are tokenized.
 */
export function useHighlightedCode(value: string, language: string): ReactNode[] {
  const [loaded, setLoaded] = useState<LoadedHighlighter | null>(null);
  const [done, setDone] = useState<HighlightedLines>({ highlighter: null, lines: [], text: '' });

  // A trailing newline would render as an extra empty line.
  // 末尾换行会多渲染出一个空行
  const code = value.endsWith('\n') ? value.slice(0, -1) : value;
  const highlighter = loaded?.language === language ? loaded.highlighter : null;

  // Everything before the last line is complete and only needs to be tokenized once.
  // 最后一行之前的内容已经完整，只需解析一次
  const end = code.lastIndexOf('\n') + 1;
  const tail = code.slice(end);

  let next = done;

  if (next.highlighter !== highlighter || !code.startsWith(next.text)) {
    next = { highlighter, lines: [], text: '' };
  }

  if (highlighter && end > next.text.length) {
    const result = highlighter.highlight(code.slice(next.text.length, end - 1), next.state);

    next = {
      highlighter,
      lines: [...next.lines, ...result.lines],
      state: result.state,
      text: code.slice(0, end)
    };
  }

  // Adjusting state during render keeps the finished lines without an extra effect pass.
  // 在渲染期间更新 state，保存已完成的行，不必再经过一次 effect
  if (next !== done) {
    setDone(next);
  }

  const lines = useMemo(() => {
    if (!highlighter) return code.split('\n');

    return [...next.lines, highlighter.highlight(tail, next.state).lines[0]];
  }, [code, highlighter, next, tail]);

  // Load the language, ignoring the result once it is out of date.
  // 加载语言，过期的结果直接忽略
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const result = await loadHighlighter(language);

        if (!cancelled) setLoaded({ highlighter: result, language });
      } catch {
        // Keep the plain text when loading fails.
        // 加载失败时保持纯文本
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [language]);

  return lines;
}
