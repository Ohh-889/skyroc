export interface Section {
  body: string;
  title: string;
}

export interface MarkdownDocument {
  /** Text before the first second-level heading, without the title. 首个二级标题之前的正文，不含一级标题 */
  intro: string;
  sections: Section[];
  title: string;
}

export interface RelatedClause {
  names: string[];
  text: string;
}

export interface Table {
  headers: string[];
  rows: string[][];
}

const LANGUAGE_LINE = /^.*\]\(\.\/README(_zh)?\.md\).*\n?/m;

const COMPONENT_LINK = /\[`?([^\]`]+)`?\]\(\.\.\/([\w-]+)(?:\/[^)]*)?\)/g;

/**
 * Split on headings of one level, ignoring `#` inside code blocks.
 *
 * 按某一级标题拆分，忽略代码块中的 `#`。
 */
export function splitSections(markdown: string, level: number): { intro: string; sections: Section[] } {
  const prefix = `${'#'.repeat(level)} `;
  const intro: string[] = [];
  const sections: { lines: string[]; title: string }[] = [];
  let fence = false;

  for (const line of markdown.split('\n')) {
    if (/^\s*```/.test(line)) fence = !fence;

    if (!fence && line.startsWith(prefix)) sections.push({ lines: [], title: line.slice(prefix.length).trim() });
    else (sections.at(-1)?.lines ?? intro).push(line);
  }

  return {
    intro: intro.join('\n').trim(),
    sections: sections.map(item => ({ body: item.lines.join('\n').trim(), title: item.title }))
  };
}

export function parseReadme(markdown: string): MarkdownDocument {
  const { intro, sections } = splitSections(markdown, 2);
  const [, title = ''] = /^# (.+)$/m.exec(intro) ?? [];

  return {
    intro: intro
      .replace(/^# .+\n?/m, '')
      .replace(LANGUAGE_LINE, '')
      .trim(),
    sections,
    title
  };
}

/** Replace links between READMEs, which only work inside the repository. 替换 README 之间的链接，它们只在仓库内有效 */
export function flattenLinks(markdown: string) {
  return markdown.replace(COMPONENT_LINK, '`$1`');
}

function splitSentences(text: string) {
  return text
    .split(/(?<=[。；])|(?<=[.;])\s+(?=[A-Z`[])|\n{2,}/)
    .map(item => item.trim())
    .filter(Boolean);
}

export function getFirstSentence(intro: string) {
  return flattenLinks(splitSentences(intro)[0] ?? '');
}

/**
 * Clauses that point to a better component, such as "For X, use [`Y`](../y)". Other links, such as "Built on", are
 * skipped.
 *
 * 指向更合适组件的句子，如「需要 X 时，请使用 [`Y`](../y)」。「基于 Y 封装」之类的链接会跳过。
 */
export function readRelated(intro: string): RelatedClause[] {
  return splitSentences(intro).flatMap(sentence => {
    const names = [...sentence.matchAll(COMPONENT_LINK)].map(match => match[2] ?? '');
    const isAdvice = /^(For|If|To|When) /.test(sentence) || /请使用|使用 \[|放进 \[/.test(sentence);

    return names.length > 0 && isAdvice ? [{ names, text: flattenLinks(sentence).replace(/；$/, '。') }] : [];
  });
}

/** Top-level list items; wrapped lines are joined. 顶层列表项，换行会合并 */
export function readList(markdown: string): string[] {
  const items: string[] = [];

  for (const line of markdown.split('\n')) {
    if (/^[-*] /.test(line)) items.push(line.slice(2).trim());
    else if (items.length > 0 && /^\s+\S/.test(line)) items.push(`${items.pop()}\n${line}`);
  }

  return items.map(flattenLinks);
}

function readCells(line: string) {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map(cell => cell.replaceAll('\\|', '|').trim());
}

/** Extract the tables, and return the text around them. 提取表格，并返回表格以外的正文 */
export function splitTables(markdown: string): { tables: Table[]; text: string } {
  const lines = markdown.split('\n');
  const tables: Table[] = [];
  const text: string[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? '';

    if (line.startsWith('|') && /^\|[\s:|-]+\|$/.test(lines[index + 1]?.trim() ?? '')) {
      const table: Table = { headers: readCells(line), rows: [] };

      for (index += 2; lines[index]?.startsWith('|'); index += 1) table.rows.push(readCells(lines[index] ?? ''));

      tables.push(table);
      index -= 1;
    } else {
      text.push(line);
    }
  }

  return {
    tables,
    text: text
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  };
}

export function renderTable(table: Table) {
  const rows = [table.headers, table.headers.map(() => '---'), ...table.rows];

  return rows.map(row => `| ${row.map(cell => cell.replaceAll('|', '\\|')).join(' | ')} |`).join('\n');
}
