import fs from 'node:fs';
import path from 'node:path';

import { type Comment, parseSync } from 'oxc-parser';

/**
 * AST nodes are read structurally, since only a few fields of each kind are used.
 *
 * AST 节点按结构读取，每种节点只用到少数字段。
 */
// oxlint-disable-next-line typescript/no-explicit-any
export type Node = any;

export interface VariantsData {
  defaults: Record<string, string>;
  slots: string[];
  variants: Record<string, string[]>;
}

export interface ModuleData {
  code: string;
  comments: Comment[];
  /** Type aliases and interfaces by name. 按名称存放的类型别名与接口 */
  declarations: Map<string, Node>;
  file: string;
  /** Imports by local name; `imported` is `*` for a namespace. 按本地名存放的引入，命名空间引入的 `imported` 为 `*` */
  imports: Map<string, { imported: string; specifier: string }>;
  program: Node;
  /** `tv()` calls by variable name. 按变量名存放的 `tv()` 调用 */
  variants: Map<string, VariantsData>;
}

export interface ExportEntry {
  /** File that declares it, or the last library file before an external package. 声明所在文件；来自外部包时为库内最后一个文件 */
  file: string;
  isType: boolean;
  name: string;
}

const cache = new Map<string, ModuleData>();

export function getKeyName(node: Node): string {
  return String(node?.name ?? node?.value ?? '');
}

function getObjectKeys(node: Node): string[] {
  if (node?.type !== 'ObjectExpression') return [];

  return node.properties.filter((item: Node) => item.type === 'Property').map((item: Node) => getKeyName(item.key));
}

function getProperty(node: Node, name: string): Node {
  return node?.properties?.find((item: Node) => item.type === 'Property' && getKeyName(item.key) === name)?.value;
}

/** Unwrap `as const` and similar. 去掉 `as const` 等包装 */
function unwrap(node: Node): Node {
  return node?.type === 'TSAsExpression' || node?.type === 'TSSatisfiesExpression' ? unwrap(node.expression) : node;
}

function readVariants(options: Node, code: string): VariantsData {
  const variants: Record<string, string[]> = {};
  const defaults: Record<string, string> = {};
  const variantsNode = getProperty(options, 'variants');

  for (const key of getObjectKeys(variantsNode)) variants[key] = getObjectKeys(getProperty(variantsNode, key));

  const defaultsNode = getProperty(options, 'defaultVariants');

  for (const key of getObjectKeys(defaultsNode)) {
    const value = getProperty(defaultsNode, key);

    defaults[key] = code.slice(value.start, value.end);
  }

  return { defaults, slots: getObjectKeys(getProperty(options, 'slots')), variants };
}

function readDeclaration(node: Node, data: ModuleData) {
  if (node?.type === 'TSInterfaceDeclaration' || node?.type === 'TSTypeAliasDeclaration') {
    data.declarations.set(node.id.name, node);
  }

  if (node?.type !== 'VariableDeclaration') return;

  for (const item of node.declarations) {
    const init = unwrap(item.init);

    if (init?.type === 'CallExpression' && init.callee.name === 'tv') {
      data.variants.set(item.id.name, readVariants(init.arguments[0], data.code));
    }
  }
}

export function readModule(file: string): ModuleData {
  const cached = cache.get(file);

  if (cached) return cached;

  const code = fs.readFileSync(file, 'utf-8');
  const { comments, errors, program } = parseSync(file, code);

  if (errors.length > 0) throw new Error(`${file}: ${errors[0]?.message}`);

  const data: ModuleData = {
    code,
    comments,
    declarations: new Map(),
    file,
    imports: new Map(),
    program,
    variants: new Map()
  };

  for (const node of program.body as Node[]) {
    if (node.type === 'ImportDeclaration') {
      for (const item of node.specifiers) {
        const fallback = item.type === 'ImportNamespaceSpecifier' ? '*' : 'default';
        const imported = item.type === 'ImportSpecifier' ? getKeyName(item.imported) : fallback;

        data.imports.set(item.local.name, { imported, specifier: node.source.value });
      }
    }

    readDeclaration(node.type === 'ExportNamedDeclaration' ? node.declaration : node, data);
  }

  cache.set(file, data);

  return data;
}

function findFile(base: string) {
  const candidates = [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')];

  return candidates.find(file => fs.existsSync(file) && fs.statSync(file).isFile());
}

/**
 * Resolve a relative import, or a workspace package whose `exports` point at TypeScript source. Other packages return
 * `undefined`.
 *
 * 解析相对引入，以及 `exports` 指向 TypeScript 源码的 workspace 包，其他包返回 `undefined`。
 */
export function resolveModule(from: string, specifier: string): string | undefined {
  if (specifier.startsWith('.')) return findFile(path.resolve(path.dirname(from), specifier));

  const parts = specifier.split('/');
  const packageName = parts.slice(0, specifier.startsWith('@') ? 2 : 1).join('/');
  const subpath = `.${specifier.slice(packageName.length)}`;

  for (let dir = path.dirname(from); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    const root = path.join(dir, 'node_modules', packageName);

    if (fs.existsSync(path.join(root, 'package.json'))) {
      const entry = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8')).exports?.[subpath];

      return typeof entry === 'string' && /\.tsx?$/.test(entry) ? path.join(root, entry) : undefined;
    }
  }

  return undefined;
}

interface ExportSpecifier {
  imported: string;
  isType: boolean;
  name: string;
  /** Module it comes from, if not declared in this file. 来源模块，在本文件声明时为空 */
  source?: string;
}

/** Names exported by one statement, except `export *`. 单条语句导出的名称，不含 `export *` */
function readExportSpecifiers(module: ModuleData, node: Node): ExportSpecifier[] {
  if (node.type === 'ExportDefaultDeclaration') return [{ imported: '', isType: false, name: 'default' }];

  if (node.type !== 'ExportNamedDeclaration') return [];

  const { declaration } = node;

  if (declaration?.type === 'VariableDeclaration') {
    return declaration.declarations.map((item: Node) => ({ imported: '', isType: false, name: item.id.name }));
  }

  if (declaration) return [{ imported: '', isType: declaration.type.startsWith('TS'), name: declaration.id.name }];

  return node.specifiers.map((item: Node): ExportSpecifier => {
    const local = getKeyName(item.local);
    const binding = node.source ? undefined : module.imports.get(local);

    return {
      imported: binding?.imported ?? local,
      isType: node.exportKind === 'type' || item.exportKind === 'type' || module.declarations.has(local),
      name: getKeyName(item.exported),
      source: node.source?.value ?? binding?.specifier
    };
  });
}

/** Collect everything a module exports, following re-exports. 收集模块的全部导出，沿 re-export 追踪 */
export function collectExports(file: string, seen = new Set<string>()): Map<string, ExportEntry> {
  const result = new Map<string, ExportEntry>();

  if (seen.has(file)) return result;

  seen.add(file);

  const module = readModule(file);
  const starExports: ExportEntry[] = [];

  for (const node of module.program.body as Node[]) {
    if (node.type === 'ExportAllDeclaration') {
      const target = resolveModule(file, node.source.value);

      if (target) starExports.push(...collectExports(target, seen).values());
    }

    for (const { imported, isType, name, source } of readExportSpecifiers(module, node)) {
      const target = source && resolveModule(file, source);
      const found = target ? collectExports(target).get(imported) : undefined;

      result.set(name, { file: found?.file ?? (target || file), isType: isType || Boolean(found?.isType), name });
    }
  }

  // Explicit exports win over `export *`.
  // 显式导出优先于 `export *`
  for (const entry of starExports) {
    if (entry.name !== 'default' && !result.has(entry.name)) result.set(entry.name, entry);
  }

  return result;
}

/** Text of the JSDoc block right before a node, without tags. 节点正上方 JSDoc 的正文，不含标签 */
export function readJsDoc(module: ModuleData, node: Node): string | undefined {
  const comment = module.comments.findLast(
    item => item.type === 'Block' && item.value.startsWith('*') && item.end <= node.start
  );

  if (!comment || !/^\s*(export\s+)?$/.test(module.code.slice(comment.end, node.start))) return undefined;

  const text = comment.value
    .split('\n')
    .map(line => line.replace(/^\s*\*\s?/, '').trimEnd())
    .join('\n')
    .split(/^\s*@/m)[0]
    ?.trim();

  return text?.replace(/([^\n])\n(?!\n)/g, '$1 ') || undefined;
}

/** Literal defaults in `const { a = 1 } = props`. 读取 `const { a = 1 } = props` 中的字面量默认值 */
export function readPropDefaults(file: string): Record<string, string> {
  const { code, program } = readModule(file);
  const defaults: Record<string, string> = {};

  function visit(node: Node) {
    if (!node || typeof node !== 'object') return;

    if (node.type === 'VariableDeclarator' && node.id.type === 'ObjectPattern' && node.init?.name === 'props') {
      for (const item of node.id.properties) {
        const { value } = item;

        if (value?.type === 'AssignmentPattern' && ['Literal', 'UnaryExpression'].includes(value.right.type)) {
          defaults[getKeyName(item.key)] = code.slice(value.right.start, value.right.end);
        }
      }
    }

    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.forEach(visit);
      else if (child && typeof child === 'object') visit(child);
    }
  }

  visit(program);

  return defaults;
}
