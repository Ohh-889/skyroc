import { parseSync } from 'oxc-parser';

import { type Table, renderTable } from './markdown';
import { type Node, getKeyName } from './modules';

export interface MdxDocument {
  content: string;
  description?: string;
  title?: string;
}

/** Evaluate a literal, array or object expression. 求值字面量、数组或对象表达式 */
function evaluate(node: Node): unknown {
  if (node.type === 'ArrayExpression') return node.elements.map(evaluate);

  if (node.type === 'ObjectExpression') {
    return Object.fromEntries(node.properties.map((item: Node) => [getKeyName(item.key), evaluate(item.value)]));
  }

  if (node.type === 'TemplateLiteral') return node.quasis.map((item: Node) => item.value.cooked).join('');

  return node.value;
}

/** Find the end of a self-closing tag, skipping strings and braces. 查找自闭合标签的结尾，跳过字符串与花括号 */
function findTagEnd(source: string, start: number) {
  let depth = 0;
  let quote = '';

  for (let index = start; index < source.length; index += 1) {
    const char = source[index] ?? '';

    if (quote) {
      if (char === '\\') index += 1;
      else if (char === quote) quote = '';
    } else if (/["'`]/.test(char)) quote = char;
    else if (char === '{') depth += 1;
    else if (char === '}') depth -= 1;
    else if (depth === 0 && source.startsWith('/>', index)) return index + 2;
  }

  throw new Error(`Unclosed tag: ${source.slice(start, start + 60)}`);
}

function readAttributes(tag: string): Record<string, unknown> {
  const { errors, program } = parseSync('tag.tsx', `(${tag})`);

  if (errors.length > 0) throw new Error(`${errors[0]?.message}: ${tag.slice(0, 60)}`);

  const element = (program.body[0] as Node).expression;
  const { attributes } = (element.expression ?? element).openingElement;

  return Object.fromEntries(
    attributes.map((item: Node) => {
      const value = item.value?.type === 'JSXExpressionContainer' ? item.value.expression : item.value;

      return [item.name.name, value ? evaluate(value) : true];
    })
  );
}

function code(value: unknown) {
  return value ? `\`${String(value)}\`` : '-';
}

type Row = Record<string, unknown>;

function toPropsTable(rows: Row[]): Table {
  return {
    headers: ['属性', '类型', '默认值', '说明'],
    rows: rows.map(row => [
      code(row.name),
      code(row.type),
      code(row.default),
      `${row.required ? '必填，' : ''}${String(row.description ?? '')}`
    ])
  };
}

function renderTag(name: string, attributes: Record<string, unknown>) {
  if (name === 'Demo') return `示例：\`${String(attributes.src).split('/').at(-1)}\``;

  if (name === 'PropsTable') return renderTable(toPropsTable(attributes.data as Row[]));

  if (name === 'UnionType') {
    return `**\`${String(attributes.name)}\`**：${String(attributes.description ?? '')}\n\n${code(attributes.type)}`;
  }

  if (name === 'TypeTable') {
    return (attributes.data as Row[])
      .map(item => {
        const table = renderTable({
          ...toPropsTable((item.fields as Row[]) ?? []),
          headers: ['字段', '类型', '默认值', '说明']
        });

        return `**\`${String(item.name)}\`**：${String(item.description ?? '')}\n\n${table}`;
      })
      .join('\n\n');
  }

  if (name === 'Card') return `- ${String(attributes.title)}：${String(attributes.description ?? '')}`;

  return '';
}

/** Turn an MDX page into plain Markdown, with prop tables expanded. 把 MDX 页面转为纯 Markdown，并展开属性表 */
export function parseMdx(source: string): MdxDocument {
  const [frontmatter = '', yaml = ''] = /^---\n([\s\S]*?)\n---\n/.exec(source) ?? [];
  const body = source.slice(frontmatter.length);
  const output: string[] = [];
  let fence = false;
  let offset = 0;

  while (offset < body.length) {
    const lineEnd = body.includes('\n', offset) ? body.indexOf('\n', offset) + 1 : body.length;
    const line = body.slice(offset, lineEnd);
    const isWrapper = !fence && /^\s*<\/?[A-Z]\w*>\s*$/.test(line);
    const tag = fence || isWrapper ? null : /^\s*<([A-Z]\w*)/.exec(line);

    if (/^\s*```/.test(line)) fence = !fence;

    if (tag) {
      const end = findTagEnd(body, offset);
      const next = body.indexOf('\n', end);

      output.push(`${renderTag(tag[1] ?? '', readAttributes(body.slice(offset, end)))}\n`);
      offset = next === -1 ? body.length : next + 1;
    } else {
      if (fence || (!isWrapper && !/^(import|export) /.test(line))) output.push(line);
      offset = lineEnd;
    }
  }

  function readField(name: string) {
    return new RegExp(`^${name}: *(.+)$`, 'm').exec(yaml)?.[1]?.replace(/^(['"])(.*)\1$/, '$2');
  }

  return { content: output.join('').trim(), description: readField('description'), title: readField('title') };
}
