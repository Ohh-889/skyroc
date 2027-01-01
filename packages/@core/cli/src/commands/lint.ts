import fs from 'node:fs';
import path from 'node:path';

import fg from 'fast-glob';
import {
  type Expression,
  type ImportDeclaration,
  type ImportSpecifier,
  type JSXAttribute,
  type JSXOpeningElement,
  Visitor,
  parseSync
} from 'oxc-parser';

import { LIBRARIES } from '../libraries';
import { findApi, findProp, suggest } from '../query';
import { stripQuotes } from '../render/component';
import { pickText } from '../render/text';
import type { LibraryContext } from '../resolve';
import { CliError } from '../resolve/errors';
import type { LibraryData } from '../schema';

export interface LintProblem {
  column: number;
  file: string;
  line: number;
  message: string;
  rule: 'as-child-slots' | 'deprecated-prop' | 'invalid-prop-value' | 'syntax' | 'unknown-import';
}

/** Props ignored when `asChild` is set, by component. 设置 `asChild` 后会被忽略的属性，按组件列出 */
const IGNORED_WITH_AS_CHILD: Record<string, string[] | undefined> = {
  Button: ['leading', 'trailing'],
  ButtonIcon: ['leading', 'trailing']
};

/** String literals an expression can evaluate to. Anything else is left to the type checker. 表达式可能得到的字符串字面量，其余交给类型检查 */
function getLiterals(node: Expression): { start: number; value: string }[] {
  if (node.type === 'Literal') return typeof node.value === 'string' ? [{ start: node.start, value: node.value }] : [];
  if (node.type === 'ConditionalExpression') return [...getLiterals(node.consequent), ...getLiterals(node.alternate)];
  if (node.type === 'LogicalExpression') return [...getLiterals(node.left), ...getLiterals(node.right)];
  if (node.type === 'ParenthesizedExpression') return getLiterals(node.expression);

  return [];
}

function getAttributeLiterals({ value }: JSXAttribute) {
  if (value?.type === 'Literal') return getLiterals(value);
  if (value?.type === 'JSXExpressionContainer' && value.expression.type !== 'JSXEmptyExpression') {
    return getLiterals(value.expression);
  }

  return [];
}

function isExplicitlyFalse({ value }: JSXAttribute) {
  return (
    value?.type === 'JSXExpressionContainer' && value.expression.type === 'Literal' && value.expression.value === false
  );
}

/**
 * Names exported from an import path, or undefined when the path is not part of the library. 引入路径提供的名称，不属于该库时为
 * undefined
 */
function getExportedNames(data: LibraryData, specifier: string) {
  const items = data.components.flatMap(item => item.exports);
  const { package: packageName } = data.library;

  if (specifier === packageName || specifier.startsWith(`${packageName}/`)) {
    const names = items.filter(item => item.from.package === specifier).map(item => item.name);

    // Entries without data, such as CSS files, cannot be checked.
    // 没有数据的入口（如 CSS 文件）无法检查
    if (names.length === 0) return undefined;

    return [...names, ...(LIBRARIES.find(item => item.package === packageName)?.otherExports ?? [])];
  }

  const names = items
    .filter(item => item.from.source && `/${specifier}`.endsWith(`/${item.from.source}`))
    .map(item => item.name);

  return names.length > 0 ? names : undefined;
}

function getImportHint(data: LibraryData, name: string, specifier: string) {
  const elsewhere = data.components.flatMap(item => item.exports).find(item => item.name === name && item.from.package);

  if (elsewhere && specifier.startsWith(data.library.package)) return ` Import it from "${elsewhere.from.package}".`;

  const [closest] = suggest(name, getExportedNames(data, specifier) ?? [], 1);

  return closest ? ` Did you mean "${closest}"?` : '';
}

/** What linting needs from the project. 检查时需要的项目信息 */
type LintContext = Pick<LibraryContext, 'cwd' | 'data' | 'locale'>;

export function lintCode(context: LintContext, code: string, file: string): LintProblem[] {
  const { data, locale } = context;
  const { errors, program } = parseSync(file, code);
  const problems: LintProblem[] = [];
  /** Local name to exported name. 本地名称到导出名称 */
  const imported = new Map<string, string>();

  function report(offset: number, rule: LintProblem['rule'], message: string) {
    const before = code.slice(0, offset).split('\n');

    problems.push({ column: before.at(-1)!.length + 1, file, line: before.length, message, rule });
  }

  if (errors[0]) {
    report(errors[0].labels[0]?.start ?? 0, 'syntax', errors[0].message);

    return problems;
  }

  function checkImport(node: ImportDeclaration) {
    const names = getExportedNames(data, node.source.value);
    // The data does not list shared types, and the type checker already covers type imports.
    // 数据不含公共类型，且类型引入已由类型检查覆盖
    const specifiers = node.specifiers.filter(
      item => item.type === 'ImportSpecifier' && item.importKind !== 'type' && node.importKind !== 'type'
    ) as ImportSpecifier[];

    for (const item of names ? specifiers : []) {
      const name = item.imported.type === 'Identifier' ? item.imported.name : item.imported.value;

      if (names?.includes(name)) imported.set(item.local.name, name);
      else {
        const hint = getImportHint(data, name, node.source.value);

        report(item.start, 'unknown-import', `"${name}" is not exported from "${node.source.value}".${hint}`);
      }
    }
  }

  for (const node of program.body) {
    if (node.type === 'ImportDeclaration') checkImport(node);
  }

  function checkElement(node: JSXOpeningElement) {
    const component = node.name.type === 'JSXIdentifier' ? imported.get(node.name.name) : undefined;
    const api = component && findApi(data, component);

    if (!component || !api) return;

    const attributes = node.attributes.flatMap(item => {
      return item.type === 'JSXAttribute' && item.name.type === 'JSXIdentifier'
        ? [{ name: item.name.name, node: item }]
        : [];
    });

    for (const attribute of attributes) {
      const prop = findProp(data, api, attribute.name);
      const values = prop?.values?.map(stripQuotes);

      if (prop?.deprecated) {
        const message = pickText(prop.deprecated.message, locale);

        report(attribute.node.start, 'deprecated-prop', `\`${prop.name}\` of ${component} is deprecated. ${message}`);
      }

      for (const literal of values ? getAttributeLiterals(attribute.node) : []) {
        if (!values?.includes(literal.value)) {
          report(
            literal.start,
            'invalid-prop-value',
            `"${literal.value}" is not a valid \`${attribute.name}\` of ${component}. Use one of: ${values?.join(', ')}.`
          );
        }
      }
    }

    const asChild = attributes.find(item => item.name === 'asChild');

    if (!asChild || isExplicitlyFalse(asChild.node)) return;

    for (const attribute of attributes) {
      if (IGNORED_WITH_AS_CHILD[component]?.includes(attribute.name)) {
        report(
          attribute.node.start,
          'as-child-slots',
          `\`${attribute.name}\` is not rendered when ${component} has \`asChild\`. Put it inside the child element.`
        );
      }
    }
  }

  new Visitor({ JSXOpeningElement: checkElement }).visit(program);

  return problems;
}

export function lintFiles(context: LintContext, targets: string[]) {
  const { cwd } = context;
  const patterns = (targets.length > 0 ? targets : ['.']).map(target => {
    const file = path.resolve(cwd, target);

    if (!fs.existsSync(file)) {
      if (fg.isDynamicPattern(target)) return target;

      throw new CliError(`${target} does not exist.`);
    }

    const relative = path.relative(cwd, file).split(path.sep).join('/');
    const escaped = relative && fg.escapePath(relative);

    if (fs.statSync(file).isFile()) return escaped;

    return `${escaped ? `${escaped}/` : ''}**/*.{jsx,tsx}`;
  });
  const files = fg.sync(patterns, {
    cwd,
    ignore: ['**/node_modules/**', '**/{dist,build,out,coverage,.next}/**'],
    onlyFiles: true
  });

  return {
    files: files.length,
    problems: files.toSorted().flatMap(file => {
      return lintCode(context, fs.readFileSync(path.resolve(cwd, file), 'utf-8'), file);
    })
  };
}

export function renderLint(result: ReturnType<typeof lintFiles>) {
  const { files, problems } = result;
  const lines = problems.map(item => `${item.file}:${item.line}:${item.column} ${item.rule}: ${item.message}`);

  return [...lines, `${problems.length} problems in ${files} files.`].join('\n');
}
