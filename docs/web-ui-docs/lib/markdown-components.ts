import { readFileSync } from 'node:fs';
import type { PropItem } from '../components/props-table';
import type { TypeDataDef } from '../components/type-table';
import { resolveDemoSource } from './demo-source';

interface MdxAttribute {
  name?: string;
  type: string;
  /** Plain string, or an expression whose source is in `value`. 字符串，或源码存于 `value` 的表达式 */
  value?: string | { value: string } | null;
}

interface MdxElement {
  attributes: MdxAttribute[];
  children: MdxElement[];
  name: string | null;
  type: string;
}

function getAttribute(node: MdxElement, name: string) {
  const attribute = node.attributes.find(item => item.type === 'mdxJsxAttribute' && item.name === name);

  return typeof attribute?.value === 'string' ? attribute.value : attribute?.value?.value;
}

function getRequiredAttribute(node: MdxElement, name: string) {
  const value = getAttribute(node, name);

  if (!value) throw new Error(`<${node.name}> is missing "${name}"`);

  return value;
}

/**
 * Evaluate `data={[...]}`. Only runs at build time, on MDX from this repository.
 *
 * 求值 `data={[...]}`，只在构建时对本仓库的 MDX 执行。
 */
function getData<T>(node: MdxElement) {
  // oxlint-disable-next-line no-new-func
  return new Function(`return (${getRequiredAttribute(node, 'data')})`)() as T[];
}

function toCell(value: unknown) {
  return String(value ?? '-')
    .replaceAll('|', String.raw`\|`)
    .replaceAll(/\s*\n\s*/g, ' ');
}

function toCode(value: unknown) {
  return value ? `\`${toCell(value)}\`` : '-';
}

function toTable(head: string[], rows: string[][]) {
  return [head, head.map(() => '---'), ...rows].map(cells => `| ${cells.join(' | ')} |`).join('\n');
}

function renderDemo(node: MdxElement) {
  const { filePath } = resolveDemoSource(getRequiredAttribute(node, 'src'));

  const code = readFileSync(filePath, 'utf-8').trim();
  // A demo may contain a fence of its own.
  // Demo 自身可能含有代码围栏
  const fence = code.includes('```') ? '````' : '```';

  return `${fence}tsx\n${code}\n${fence}`;
}

function renderPropsTable(node: MdxElement) {
  const rows = getData<PropItem>(node).map(item => [
    toCode(item.name) + (item.required ? '（必填）' : ''),
    toCode(item.type),
    toCode(item.default),
    toCell(item.description)
  ]);

  return toTable(['属性', '类型', '默认值', '说明'], rows);
}

function renderTypeTable(node: MdxElement) {
  return getData<TypeDataDef>(node)
    .map(({ description, fields, name }) => {
      const rows = fields.map(field => [
        toCode(field.name) + (field.required ? '（必填）' : ''),
        toCode(field.type),
        toCell(field.description)
      ]);

      return [`#### ${name}`, description, toTable(['字段', '类型', '说明'], rows)].filter(Boolean).join('\n\n');
    })
    .join('\n\n');
}

function renderUnionType(node: MdxElement) {
  const type = `\`\`\`ts\n${getRequiredAttribute(node, 'type')}\n\`\`\``;

  return [`#### ${getRequiredAttribute(node, 'name')}`, getAttribute(node, 'description'), type]
    .filter(Boolean)
    .join('\n\n');
}

function renderCard(node: MdxElement) {
  const title = getAttribute(node, 'title');
  const href = getAttribute(node, 'href');
  const description = getAttribute(node, 'description');

  return `- ${href ? `[${title}](${href})` : title}${description ? `: ${description}` : ''}`;
}

const RENDERERS: Record<string, (node: MdxElement) => string> = {
  Card: renderCard,
  Cards: node => node.children.map(child => renderCard(child)).join('\n'),
  Demo: renderDemo,
  PropsTable: renderPropsTable,
  TypeTable: renderTypeTable,
  UnionType: renderUnionType
};

/**
 * Turn the docs components into plain Markdown for AI readers. It runs while the MDX is compiled, so the deployed
 * worker never reads the file system.
 *
 * 把文档组件转成 AI 可读的 Markdown。在 MDX 编译时执行，部署后的 Worker 不需要读文件系统。
 */
export function stringifyComponent(node: { type: string }) {
  if (node.type !== 'mdxJsxFlowElement' && node.type !== 'mdxJsxTextElement') return undefined;

  const element = node as unknown as MdxElement;
  const render = element.name ? RENDERERS[element.name] : undefined;

  return render?.(element);
}
