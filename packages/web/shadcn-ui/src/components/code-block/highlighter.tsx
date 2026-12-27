import type { CSSProperties, ReactNode } from 'react';
import type { GrammarState, HighlighterCore } from 'shiki/core';

/** Languages that can be highlighted. Each one loads the first time it is used. 支持的语言，首次使用时才加载 */
const LANGUAGES = {
  bash: () => import('shiki/langs/shellscript.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  diff: () => import('shiki/langs/diff.mjs'),
  go: () => import('shiki/langs/go.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  java: () => import('shiki/langs/java.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  jsx: () => import('shiki/langs/jsx.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  vue: () => import('shiki/langs/vue.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs')
};

type LanguageName = keyof typeof LANGUAGES;

const ALIASES = new Map<string, LanguageName>([
  ['js', 'javascript'],
  ['md', 'markdown'],
  ['py', 'python'],
  ['sh', 'bash'],
  ['shell', 'bash'],
  ['ts', 'typescript'],
  ['yml', 'yaml'],
  ['zsh', 'bash']
]);

export interface HighlightResult {
  /** One node per line. */
  lines: ReactNode[];
  /** Grammar state after the last line; pass it back to continue from there. */
  state?: GrammarState;
}

export interface CodeHighlighter {
  /** Highlights code, optionally continuing from an earlier grammar state. */
  highlight: (code: string, state?: GrammarState) => HighlightResult;
}

let shikiPromise: Promise<HighlighterCore> | undefined;

async function createShiki() {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript')
  ]);

  return createHighlighterCore({
    // The JavaScript engine needs no WASM.
    // JavaScript 引擎不需要加载 WASM
    engine: createJavaScriptRegexEngine({ forgiving: true }),
    langs: [],
    themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')]
  });
}

function getShiki() {
  // Forget a failed load, so the next block can try again.
  // 加载失败时清掉缓存，下次使用可以重试
  shikiPromise ??= createShiki().catch((error: unknown) => {
    shikiPromise = undefined;
    throw error;
  });

  return shikiPromise;
}

function resolveLanguage(language: string): LanguageName | 'ansi' | null {
  const name = language.toLowerCase();

  if (name === 'ansi') return name;

  if (Object.hasOwn(LANGUAGES, name)) return name as LanguageName;

  return ALIASES.get(name) ?? null;
}

/** Loads a language and returns its highlighter, or null for a language that is not supported. */
export async function loadHighlighter(language: string): Promise<CodeHighlighter | null> {
  const lang = resolveLanguage(language);

  if (!lang) return null;

  const shiki = await getShiki();

  if (lang !== 'ansi') {
    await shiki.loadLanguage(LANGUAGES[lang]);
  }

  function tokenize(code: string, state?: GrammarState) {
    return shiki.codeToTokens(code, {
      defaultColor: false,
      grammarState: state,
      lang: lang as string,
      themes: { dark: 'github-dark', light: 'github-light' }
    });
  }

  return {
    highlight(code, state) {
      // ANSI has no grammar state: tokenizing line by line keeps colors the same whether or not the output streams.
      // ANSI 没有语法状态，逐行解析可保证流式与一次性输出的颜色一致
      const tokens =
        lang === 'ansi' ? code.split('\n').flatMap(line => tokenize(line).tokens) : tokenize(code, state).tokens;

      return {
        lines: tokens.map(line =>
          line.map((token, index) => (
            <span
              className="text-(--shiki-light) dark:text-(--shiki-dark)"
              key={index}
              style={token.htmlStyle as CSSProperties}
            >
              {token.content}
            </span>
          ))
        ),
        state: lang === 'ansi' ? undefined : shiki.getLastGrammarState(tokens)
      };
    }
  };
}
