import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { SCHEMA_VERSION } from '../schema';
import type { ApiData, ExportData, GuideData, LibraryData, Locale, LocalizedText, PropData } from '../schema';
import { UNKNOWN_TYPE } from './api';
import { type ComponentSource, createComponent, getKind } from './component';
import type { BuildConfig, GuideConfig } from './config';
import type { BuildContext } from './context';
import { parseMdx } from './mdx';
import { collectExports } from './modules';

export { defineConfig } from './config';
export type { BuildConfig, ExtraComponentConfig, GuideConfig, LocalizedFile } from './config';

export interface BuildResult {
  data: LibraryData;
  /** Problems that do not stop the build, such as docs that differ from the source. 不中断构建的问题，如文档与源码不一致 */
  warnings: string[];
}

function createGuide(context: BuildContext, guide: GuideConfig): GuideData | undefined {
  const content: LocalizedText = {};
  const description: LocalizedText = {};
  const title: LocalizedText = {};

  for (const [locale, name] of Object.entries(guide.file) as [Locale, string][]) {
    const file = path.resolve(context.cwd, name);

    if (fs.existsSync(file)) {
      const source = fs.readFileSync(file, 'utf-8');
      const mdx = file.endsWith('.mdx') ? parseMdx(source) : undefined;

      content[locale] = mdx?.content ?? source.trim();
      title[locale] = mdx?.title ?? /^# (.+)$/m.exec(source)?.[1] ?? guide.name;
      description[locale] = mdx?.description ?? /^description: *['"]?(.+?)['"]?$/m.exec(source)?.[1] ?? '';
    } else {
      context.warnings.push(`Guide "${guide.name}": ${name} does not exist`);
    }
  }

  if (Object.keys(content).length === 0) return undefined;

  return { content, description: guide.description ?? description, name: guide.name, title: guide.title ?? title };
}

/** Exports of the package that no component declares. 包中不归属任何组件的导出 */
function createSharedExports(context: BuildContext, data: LibraryData): ExportData[] {
  const known = new Set(data.components.flatMap(item => item.exports).map(item => item.name));
  const shared = new Map<string, ExportData>();

  for (const item of context.entryExports) {
    for (const entry of item.exports.values()) {
      if (!known.has(entry.name) && !shared.has(entry.name)) {
        shared.set(entry.name, { from: { package: item.path }, kind: getKind(entry), name: entry.name });
      }
    }
  }

  return [...shared.values()];
}

/**
 * Fill in props that only restate a default, using the component they are inherited from.
 *
 * 部分属性只写了新的默认值，从被继承的组件补全其余信息。
 */
function completeInheritedProps(data: LibraryData) {
  const apis = new Map(data.components.flatMap(item => item.api).map(item => [item.name, item]));

  function findProp(api: ApiData, name: string, seen = new Set<string>()): PropData | undefined {
    seen.add(api.name);

    for (const item of api.inherits ?? []) {
      const parent = seen.has(item.name) ? undefined : apis.get(item.name);
      const own = parent?.props.find(prop => prop.name === name && prop.type !== UNKNOWN_TYPE);
      const found = own ?? (parent && findProp(parent, name, seen));

      if (found) return found;
    }

    return undefined;
  }

  for (const api of apis.values()) {
    api.props = api.props.map(prop => {
      const source = prop.type === UNKNOWN_TYPE ? findProp(api, prop.name) : undefined;

      if (source)
        return { ...source, ...prop, description: { ...source.description, ...prop.description }, type: source.type };

      // An attribute of a native element, such as `type` of a button; only its default is known.
      // 原生元素的属性，如按钮的 `type`，只能得知默认值
      if (prop.type === UNKNOWN_TYPE && /^['"]/.test(prop.default ?? '')) return { ...prop, type: 'string' };

      return prop;
    });
  }
}

function checkConfigKeys(context: BuildContext, data: LibraryData) {
  const { config, cwd } = context;

  if (!config.configTypes) return;

  const source = fs.readFileSync(path.resolve(cwd, config.configTypes), 'utf-8');

  for (const { configKey, name } of data.components.flatMap(item => item.api)) {
    if (configKey && !new RegExp(`^  ${configKey}\\?:`, 'm').test(source)) {
      context.warnings.push(`${name}: reads the "${configKey}" config, which ${config.configTypes} does not declare`);
    }
  }
}

function listComponents(cwd: string, config: BuildConfig): ComponentSource[] {
  const root = path.resolve(cwd, config.components);
  const components = fs
    .readdirSync(root, { withFileTypes: true })
    .filter(item => item.isDirectory())
    .map((item): ComponentSource => ({ dir: path.join(root, item.name), name: item.name }));

  const extras = (config.extras ?? []).map((item): ComponentSource => ({
    ...item,
    dir: path.resolve(cwd, item.dir),
    isExtra: true
  }));

  return [...components, ...extras].toSorted((a, b) => a.name.localeCompare(b.name));
}

/** Collect the data of a library without writing it. 收集组件库数据，不写入文件 */
export async function createLibraryData(cwd: string, config: BuildConfig): Promise<BuildResult> {
  const { version } = JSON.parse(fs.readFileSync(path.join(cwd, 'package.json'), 'utf-8')) as { version: string };
  const entryExports = Object.entries(config.packageEntries).map(([entryPath, file]) => ({
    exports: collectExports(path.resolve(cwd, file)),
    path: entryPath
  }));

  const context: BuildContext = {
    componentNames: new Set(
      entryExports.flatMap(item => [...item.exports.values()].filter(entry => !entry.isType).map(entry => entry.name))
    ),
    config,
    cwd,
    entryExports,
    errors: [],
    warnings: []
  };

  const sources = listComponents(cwd, config);
  const names = new Set(sources.map(item => item.name));

  const data: LibraryData = {
    components: sources.map(source => createComponent(context, source, names)),
    guides: (config.guides ?? []).flatMap(guide => createGuide(context, guide) ?? []),
    library: {
      description: config.description,
      ...(config.docs && { docsUrl: config.docs.url }),
      installs: config.installs,
      name: config.name,
      package: Object.keys(config.packageEntries)[0] ?? config.name,
      platform: config.platform,
      version
    },
    schemaVersion: SCHEMA_VERSION,
    tokens: (await config.tokens?.()) ?? []
  };

  data.exports = createSharedExports(context, data);
  completeInheritedProps(data);
  checkConfigKeys(context, data);

  if (context.errors.length > 0)
    throw new Error(`Invalid component docs:\n${context.errors.map(item => `- ${item}`).join('\n')}`);

  return { data, warnings: context.warnings };
}

/**
 * Build `dist/ai/components.json` from `ai.config.ts`, and return its path. 按 `ai.config.ts` 生成
 * `dist/ai/components.json` 并返回路径
 */
export async function buildLibrary(cwd: string): Promise<string> {
  const root = path.resolve(cwd);
  const { default: config } = (await import(pathToFileURL(path.join(root, 'ai.config.ts')).href)) as {
    default: BuildConfig;
  };
  const { data, warnings } = await createLibraryData(root, config);
  const output = path.join(root, 'dist/ai/components.json');

  for (const warning of warnings) console.warn(`[skyroc] ${warning}`);

  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, `${JSON.stringify(data)}\n`);

  return output;
}
