import type { ComponentData, ExportData, InstallType, LibraryInfo, Locale } from '../schema';
import { getLabels } from './text';

/** Alias shown for copied source. The real one depends on the project. 展示用的别名，实际别名取决于项目 */
const SOURCE_ALIAS = '@/';

/** Import path of an export, or undefined when the install type lacks it. 导出的引入路径，该安装方式不提供时为 undefined */
export function getImportPath(item: ExportData, install: InstallType) {
  const from = item.from[install];

  if (!from) return undefined;

  return install === 'source' ? `${SOURCE_ALIAS}${from}` : from;
}

function groupByPath(items: ExportData[], install: InstallType) {
  const groups = new Map<string, string[]>();

  for (const item of items) {
    const path = getImportPath(item, install);

    if (path) groups.set(path, [...(groups.get(path) ?? []), item.name]);
  }

  return groups;
}

/**
 * Import statements for everything a component exports, except types. The complete component comes first.
 *
 * 组件全部导出的引入语句，不含类型，完整组件排在最前。
 */
export function renderImports(component: ComponentData, install: InstallType) {
  const mainName = component.name.replaceAll('-', '');
  const values = component.exports.filter(item => item.kind !== 'type');
  const groups = groupByPath(
    values.toSorted((a, b) => Number(b.name.toLowerCase() === mainName) - Number(a.name.toLowerCase() === mainName)),
    install
  );

  return [...groups].map(([path, names]) => `import { ${names.join(', ')} } from '${path}';`).join('\n');
}

function escapeRegExp(value: string) {
  return value.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface RewriteOptions {
  /** Components whose exports can be found in the copied source. 可在拷贝的源码中找到其导出的组件 */
  components?: ComponentData[];
  install?: InstallType;
  locale?: Locale;
}

/**
 * Point package imports at the copied source. A name that was not copied keeps its package import, with a comment.
 *
 * 把包引入改为指向拷贝的源码。没有被拷贝的名称保留原来的引入，并加上注释。
 */
export function rewriteImports(code: string, library: LibraryInfo, options: RewriteOptions) {
  const { components = [], install = 'package', locale } = options;

  if (install === 'package') return code;

  const { notInSource } = getLabels(locale);

  const paths = new Map<string, string>();

  for (const item of components.flatMap(component => component.exports)) {
    const path = getImportPath(item, install);

    if (path) paths.set(item.name, path);
  }

  const pattern = new RegExp(
    `import\\s+(type\\s+)?\\{([^}]*)\\}\\s+from\\s+['"](${escapeRegExp(library.package)}(?:/[\\w-]+)?)['"];?`
  );

  return code.replaceAll(new RegExp(pattern, 'g'), statement => {
    const [, typeKeyword, names = '', specifier = ''] = pattern.exec(statement) ?? [];
    const groups = new Map<string, string[]>();

    for (const name of names.split(',').map(item => item.trim())) {
      const imported = name.replace(/^type\s+/, '').split(/\s+as\s+/)[0] ?? '';
      const path = paths.get(imported) ?? specifier;

      if (imported) groups.set(path, [...(groups.get(path) ?? []), name]);
    }

    return [...groups]
      .map(([path, members]) => {
        const result = `import ${typeKeyword ? 'type ' : ''}{ ${members.join(', ')} } from '${path}';`;

        return path === specifier ? `// ${notInSource}\n${result}` : result;
      })
      .join('\n');
  });
}
