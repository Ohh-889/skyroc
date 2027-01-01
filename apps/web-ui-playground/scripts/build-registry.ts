import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseSync } from 'oxc-parser';

interface RegistryFile {
  path: string;
  target: string;
  type: 'registry:file' | 'registry:ui';
}

interface RegistryItem {
  css?: Record<string, object>;
  dependencies?: string[];
  description?: string;
  docs?: string;
  extends?: 'none';
  files: RegistryFile[];
  name: string;
  registryDependencies?: string[];
  title: string;
  type: 'registry:block' | 'registry:file' | 'registry:style';
}

interface PackageJson {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  version: string;
}

// Override it to test against a local server. `REGISTRY_URL` is already used by the shadcn CLI.
// 本地验证时可覆盖成本机地址；REGISTRY_URL 已被 shadcn CLI 占用
const REGISTRY_URL = (process.env.SKYROC_REGISTRY_URL ?? 'https://ui-play.skyroc.me/r').replace(/\/$/, '');

const HOMEPAGE = 'https://web-ui-docs.skyroc.me';

const REPOSITORY = 'https://github.com/Ohh-889/skyroc/tree/master/packages/web/shadcn-ui/src/components';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(appRoot, '../..');
const uiRoot = path.join(repoRoot, 'packages/web/shadcn-ui');
const srcRoot = path.join(uiRoot, 'src');
const componentsRoot = path.join(srcRoot, 'components');
const docsRoot = path.join(repoRoot, 'docs/web-ui-docs/content/docs/components');
const outputDir = path.join(appRoot, 'public/r');

// Provided by the user's React project, so they are never installed.
// 由用户的 React 项目自带，不写进依赖
const HOST_PACKAGES = new Set(['react', 'react-dom']);

// Installed by the `style` item, which every component depends on.
// 由所有组件都依赖的 style 统一安装
const STYLE_PACKAGES = ['@skyroc/tailwind-plugin', 'tw-animate-css'];

const uiPackage = readJson<PackageJson>(path.join(uiRoot, 'package.json'));

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, 'utf-8')) as T;
}

function toPosix(file: string) {
  return file.split(path.sep).join('/');
}

function itemUrl(name: string) {
  return `${REGISTRY_URL}/${name}.json`;
}

/** 解析 pnpm-workspace.yaml 的 catalogs，结构固定为「分组 → 包名: 版本」 */
function readCatalogs() {
  const catalogs: Record<string, Record<string, string>> = {};
  let inCatalogs = false;
  let group = '';

  for (const line of fs.readFileSync(path.join(repoRoot, 'pnpm-workspace.yaml'), 'utf-8').split('\n')) {
    if (/^\S/.test(line) && !line.startsWith('#')) inCatalogs = line.startsWith('catalogs:');

    const groupMatch = inCatalogs && /^ {2}([\w-]+):\s*$/.exec(line);
    const entryMatch = inCatalogs && /^ {4}['"]?([^'":\s]+)['"]?:\s*['"]?([^'"#\s]+)/.exec(line);

    if (groupMatch) {
      group = groupMatch[1];
      catalogs[group] = {};
    } else if (entryMatch) {
      catalogs[group][entryMatch[1]] = entryMatch[2];
    }
  }

  return catalogs;
}

const catalogs = readCatalogs();

/** 把 catalog: / workspace: 协议换成用户能安装的真实版本 */
function resolveDependency(name: string, usedBy: string) {
  const range = uiPackage.dependencies?.[name] ?? uiPackage.peerDependencies?.[name];

  if (!range) {
    throw new Error(`${usedBy}: "${name}" is imported but not declared in @skyroc/web-ui`);
  }

  if (range.startsWith('catalog:')) {
    const version = catalogs[range.slice('catalog:'.length)]?.[name];

    if (!version) throw new Error(`${usedBy}: cannot resolve "${name}" from ${range}`);

    return `${name}@${version}`;
  }

  if (range.startsWith('workspace:')) {
    const { version } = readJson<PackageJson>(path.join(uiRoot, 'node_modules', name, 'package.json'));

    return `${name}@^${version}`;
  }

  return `${name}@${range}`;
}

/** 收集静态 import、re-export 与动态 import 的模块名 */
function getModuleSpecifiers(file: string) {
  const code = fs.readFileSync(file, 'utf-8');
  const { errors, module } = parseSync(file, code);

  if (errors.length) throw new Error(`${file}: ${errors[0].message}`);

  const specifiers = new Set(module.staticImports.map(item => item.moduleRequest.value));

  for (const entry of module.staticExports.flatMap(item => item.entries)) {
    if (entry.moduleRequest) specifiers.add(entry.moduleRequest.value);
  }

  for (const { moduleRequest } of module.dynamicImports) {
    const literal = /^(['"])(.+)\1$/.exec(code.slice(moduleRequest.start, moduleRequest.end));

    if (!literal) throw new Error(`${file}: dynamic import must use a string literal`);

    specifiers.add(literal[2]);
  }

  return [...specifiers];
}

function resolveRelativeImport(from: string, specifier: string) {
  const base = path.resolve(path.dirname(from), specifier);
  const candidates = [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')];
  const resolved = candidates.find(file => fs.existsSync(file) && fs.statSync(file).isFile());

  if (!resolved) throw new Error(`${from}: cannot resolve "${specifier}"`);

  return resolved;
}

function getPackageName(specifier: string) {
  return specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/');
}

function toRegistryFile(file: string, type: RegistryFile['type']): RegistryFile {
  return {
    path: toPosix(path.relative(uiRoot, file)),
    target: toPosix(path.relative(srcRoot, file)),
    type
  };
}

function toTitle(name: string) {
  return name
    .split('-')
    .map(word => word[0].toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Walk the imports of an item. Another component becomes a registry dependency, `types` is its own item, and any other
 * shared file (hooks, constants) is shipped with the item.
 *
 * 沿 import 推导一个条目：引用别的组件记为 registry 依赖，types 单独成条目，其余共享文件（hooks、constants）随条目一起带上。
 */
function collect(name: string, entries: string[]) {
  const files = new Set(entries);
  const packages = new Set<string>();
  const items = new Set<string>();

  function addLocalImport(file: string, specifier: string) {
    const resolved = resolveRelativeImport(file, specifier);
    const [layer, owner] = toPosix(path.relative(srcRoot, resolved)).split('/');

    if (layer === '..' || layer === 'preset') {
      throw new Error(`${file}: "${specifier}" is outside the registry sources`);
    }

    if (layer === 'components') {
      if (owner !== name) items.add(owner);
    } else if (layer === 'types') {
      if (name !== 'types') items.add('types');
    } else {
      files.add(resolved);
    }
  }

  // A Set iterates over entries added during the loop.
  // Set 遍历时会包含循环中新加入的文件
  for (const file of files) {
    for (const specifier of getModuleSpecifiers(file)) {
      const packageName = getPackageName(specifier);

      if (specifier.startsWith('.')) {
        addLocalImport(file, specifier);
      } else if (!HOST_PACKAGES.has(packageName)) {
        packages.add(packageName);
      }
    }
  }

  return { files: [...files].toSorted(), items: [...items].toSorted(), packages: [...packages].toSorted() };
}

function listSourceFiles(dir: string) {
  return fs
    .readdirSync(dir, { recursive: true, encoding: 'utf-8' })
    .filter(file => /\.tsx?$/.test(file))
    .map(file => path.join(dir, file));
}

const documentedComponents = new Set(
  fs.readdirSync(docsRoot, { recursive: true, encoding: 'utf-8' }).map(file => path.basename(file, '.mdx'))
);

/** 组件文档地址，没有文档页时指向仓库中的 README */
function getComponentUrl(name: string) {
  return documentedComponents.has(name) ? `${HOMEPAGE}/components/${name}` : `${REPOSITORY}/${name}`;
}

/** 收集一个入口文件导出的全部名称，包含 `export *` 转出的 */
function getExportNames(file: string): string[] {
  const { module } = parseSync(file, fs.readFileSync(file, 'utf-8'));

  return module.staticExports
    .flatMap(item => item.entries)
    .flatMap(entry => {
      if (entry.exportName.name) return [entry.exportName.name];
      if (!entry.moduleRequest?.value.startsWith('.')) return [];

      return getExportNames(resolveRelativeImport(file, entry.moduleRequest.value));
    });
}

/** 导出名 → 所在组件，用于把包引入改写成本地引入 */
function createExportOwners() {
  const owners = new Map<string, string>();

  for (const { name } of fs.readdirSync(componentsRoot, { withFileTypes: true }).filter(entry => entry.isDirectory())) {
    for (const exportName of getExportNames(path.join(componentsRoot, name, 'index.ts'))) owners.set(exportName, name);
  }

  return owners;
}

const exportOwners = createExportOwners();

/** 把 README 示例中的包引入改写成本地引入，一条引入可能拆成多条 */
function toLocalImports(readme: string) {
  return readme.replaceAll(
    /import (type )?\{([^}]+)\} from '@skyroc\/web-ui(?:\/primitives)?';/g,
    (_statement, typeOnly: string | undefined, specifiers: string) => {
      const groups = new Map<string, string[]>();

      for (const specifier of specifiers.split(',').flatMap(item => item.trim() || [])) {
        const owner = exportOwners.get(specifier.replace(/^type /, '').split(' as ')[0]);

        if (!owner) throw new Error(`README imports "${specifier}", which no component exports`);

        groups.set(owner, [...(groups.get(owner) ?? []), specifier]);
      }

      return [...groups]
        .map(([owner, names]) => `import ${typeOnly ?? ''}{ ${names.join(', ')} } from '@/components/${owner}';`)
        .join('\n');
    }
  );
}

/**
 * Adapt a README to copied source: local imports, absolute links, and no reliance on files that are not copied.
 *
 * 让 README 适用于拷贝的源码：本地引入、绝对链接，不依赖没有一起拷贝的文件。
 */
function toLocalReadme(readme: string) {
  const content = toLocalImports(readme)
    .replace(
      /^English \| .*$/m,
      '> This component was copied into your project. Import it from its local path; the examples assume the `@/components` alias. `ConfigProvider` is not included, so its defaults do not apply.'
    )
    .replaceAll(
      /\]\(\.\.\/([\w-]+)(?:\/README\.md)?(?:#[\w-]+)?\)/g,
      (_link, name: string) => `](${getComponentUrl(name)})`
    );

  const leftover = /from '@skyroc\/web-ui|\]\(\.{1,2}\//.exec(content);

  if (leftover) throw new Error(`README still contains "${leftover[0]}"`);

  return content;
}

/** README 首段的第一句，去掉链接与行内代码标记 */
function getDescription(name: string, readme: string) {
  const intro = readme.split(/\n{2,}/).find(block => !/^(?:#|English \|)/.test(block));
  const description = intro
    ?.replaceAll(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replaceAll('`', '')
    .split(/(?<=\.) (?=[A-Z])/)[0];

  if (!description) throw new Error(`${name}: README has no introduction`);

  return description;
}

function getReadmeFile(name: string) {
  const file = path.join(componentsRoot, name, 'README.md');

  if (!fs.existsSync(file)) throw new Error(`${name}: README.md is missing`);

  return file;
}

function createComponentItem(name: string): RegistryItem {
  const { files, items, packages } = collect(name, listSourceFiles(path.join(componentsRoot, name)));
  const readme = getReadmeFile(name);
  const dependencies = packages
    .filter(item => !STYLE_PACKAGES.includes(item))
    .map(item => resolveDependency(item, name));

  return {
    name,
    type: 'registry:block',
    title: toTitle(name),
    description: getDescription(name, fs.readFileSync(readme, 'utf-8')),
    ...(dependencies.length > 0 && { dependencies }),
    // `style` already pulls in `types`.
    // style 已经带上 types，不重复声明
    registryDependencies: ['style', ...items.filter(item => item !== 'types')].map(itemUrl),
    files: [...files.map(file => toRegistryFile(file, 'registry:ui')), toRegistryFile(readme, 'registry:file')],
    docs: [
      `Import from the local path, such as \`@/components/${name}\`, not from \`@skyroc/web-ui\`.`,
      '`ConfigProvider` is not included, so set props on each component.',
      `Docs: ${getComponentUrl(name)}`
    ].join('\n')
  };
}

function createTypesItem(): RegistryItem {
  const { files, packages } = collect('types', listSourceFiles(path.join(srcRoot, 'types')));

  return {
    name: 'types',
    type: 'registry:file',
    title: 'Types',
    dependencies: packages.map(item => resolveDependency(item, 'types')),
    files: files.map(file => toRegistryFile(file, 'registry:file'))
  };
}

function createStyleItem(): RegistryItem {
  return {
    name: 'style',
    type: 'registry:style',
    title: 'Style',
    extends: 'none',
    dependencies: STYLE_PACKAGES.map(item => resolveDependency(item, 'style')),
    registryDependencies: [itemUrl('types')],
    css: {
      '@import "tw-animate-css"': {},
      '@plugin "@skyroc/tailwind-plugin"': {}
    },
    files: []
  };
}

function createItems() {
  const components = fs
    .readdirSync(componentsRoot, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .toSorted();

  return [createStyleItem(), createTypesItem(), ...components.map(createComponentItem)];
}

function runShadcn(args: string[]) {
  const packageDir = path.join(appRoot, 'node_modules/shadcn');
  const { bin } = readJson<{ bin: string | Record<string, string> }>(path.join(packageDir, 'package.json'));
  const cli = path.join(packageDir, typeof bin === 'string' ? bin : bin.shadcn);

  execFileSync(process.execPath, [cli, ...args], { stdio: 'inherit' });
}

function build() {
  const items = createItems();
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'skyroc-registry-'));

  try {
    const registryFile = path.join(tempDir, 'registry.json');
    const tempOutput = path.join(tempDir, 'r');

    fs.writeFileSync(
      registryFile,
      JSON.stringify(
        { $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'skyroc', homepage: HOMEPAGE, items },
        null,
        2
      )
    );

    runShadcn(['build', registryFile, '--cwd', uiRoot, '--output', tempOutput]);

    for (const { files, name } of items) {
      const outputFile = path.join(tempOutput, `${name}.json`);
      const output = readJson<{ files?: Array<{ content?: string; path: string }> }>(outputFile);
      const embedded = output.files?.filter(file => typeof file.content === 'string').length ?? 0;

      if (embedded !== files.length) throw new Error(`${name}: ${embedded}/${files.length} files were embedded`);

      const readme = output.files?.find(file => file.path.endsWith('/README.md'));

      if (readme?.content) {
        readme.content = toLocalReadme(readme.content);
        fs.writeFileSync(outputFile, JSON.stringify(output, null, 2));
      }
    }

    // Replace the output only after a complete build, so a failure keeps the old files.
    // 全部成功后才替换产物，失败时保留旧文件
    fs.rmSync(outputDir, { force: true, recursive: true });
    fs.cpSync(tempOutput, outputDir, { recursive: true });
  } finally {
    fs.rmSync(tempDir, { force: true, recursive: true });
  }

  console.log(`Generated ${items.length} registry items in public/r`);
}

build();
