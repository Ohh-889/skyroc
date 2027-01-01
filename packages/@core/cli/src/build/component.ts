import fs from 'node:fs';
import path from 'node:path';

import fg from 'fast-glob';

import type {
  ApiData,
  ComponentData,
  ExampleData,
  ExportData,
  Locale,
  LocalizedText,
  RelatedComponent,
  SlotData
} from '../schema';
import { createProps, findJsDocDifferences, getApiText, isSameSet, readComponentCode } from './api';
import {
  type BuildContext,
  type Documents,
  LOCALES,
  type SourceDocument,
  detectLocale,
  relative,
  toText
} from './context';
import {
  type Section,
  flattenLinks,
  getFirstSentence,
  parseReadme,
  readList,
  readRelated,
  splitSections,
  splitTables
} from './markdown';
import { parseMdx } from './mdx';
import { type ExportEntry, collectExports, resolveModule } from './modules';

export interface ComponentSource {
  description?: LocalizedText;
  dir: string;
  docsPath?: string;
  isExtra?: boolean;
  name: string;
  title?: LocalizedText;
}

interface DocsPage {
  category?: string;
  description?: string;
  document: SourceDocument;
  examples: Map<string, string>;
  file: string;
}

const README_FILES: Record<Locale, string> = { en: 'README.md', zh: 'README_zh.md' };

const NOTES_TITLES = new Set(['Notes', '注意事项']);

function toPascalCase(name: string) {
  return name
    .split('-')
    .map(word => `${word[0]?.toUpperCase()}${word.slice(1)}`)
    .join('');
}

function byLocale(documents: Documents, read: (document: SourceDocument) => string | undefined): LocalizedText {
  const result: LocalizedText = {};

  for (const locale of LOCALES) {
    const document = documents[locale];
    const text = document && read(document);

    if (text) result[locale] = text;
  }

  return result;
}

function readDocsPage(context: BuildContext, name: string): DocsPage | undefined {
  const { config, cwd } = context;

  if (!config.docs) return undefined;

  const [file] = fg.sync(`**/${name}.mdx`, { absolute: true, cwd: path.resolve(cwd, config.docs.components) });

  if (!file) return undefined;

  const source = fs.readFileSync(file, 'utf-8');
  const mdx = parseMdx(source);
  const examples = new Map<string, string>();

  // The heading above a `<Demo>` names the example.
  // `<Demo>` 上方的标题就是示例名称
  for (const { body, title } of splitSections(mdx.content, 2).sections) {
    for (const match of body.matchAll(/^示例：`(\w+)`$/gm)) examples.set(match[1] ?? '', title);
  }

  return {
    category: /\((.+)\)$/.exec(path.dirname(file))?.[1],
    description: mdx.description,
    document: { ...splitSections(mdx.content, 2), file, title: mdx.title ?? '' },
    examples,
    file
  };
}

function readDocuments(dir: string, page: DocsPage | undefined): Documents {
  const documents: Documents = {};

  for (const locale of LOCALES) {
    const file = path.join(dir, README_FILES[locale]);

    if (fs.existsSync(file)) documents[locale] = { ...parseReadme(fs.readFileSync(file, 'utf-8')), file };
  }

  if (!documents.en && !documents.zh && page) return { zh: page.document };

  return documents;
}

function getSection(document: SourceDocument | undefined, titles: Set<string>) {
  return document?.sections.find(item => titles.has(item.title))?.body ?? '';
}

/** Sections of `## API`, keyed by exported component. 以导出的组件名为键的 `## API` 小节 */
function readApiSections(document: SourceDocument | undefined, names: Set<string>) {
  const { intro, sections } = splitSections(getSection(document, new Set(['API'])), 3);
  const components = new Map<string, string>();
  const slots: Section[] = [];
  const rest: Section[] = [];

  for (const section of sections) {
    const matched = section.title.match(/\w+/g)?.filter(name => names.has(name)) ?? [];

    if (matched.length > 0) for (const name of matched) components.set(name, section.body);
    else if (/^classNames (slots|插槽)$/.test(section.title)) slots.push(section);
    else rest.push(section);
  }

  return { components, intro, rest, slots };
}

function createSlots(sections: Partial<Record<Locale, Section[]>>): SlotData[] {
  const slots = new Map<string, SlotData>();

  for (const locale of LOCALES) {
    for (const row of (sections[locale] ?? [])
      .flatMap(item => splitTables(item.body).tables)
      .flatMap(table => table.rows)) {
      for (const [, name = ''] of (row[0] ?? '').matchAll(/`([^`]+)`/g)) {
        const slot = slots.get(name) ?? { name };

        slots.set(name, { ...slot, description: { ...slot.description, [locale]: flattenLinks(row[1] ?? '') } });
      }
    }
  }

  return [...slots.values()];
}

function readConfigKey(file: string) {
  return /useComponentConfig\('(\w+)'\)/.exec(fs.readFileSync(file, 'utf-8'))?.[1];
}

/** Exports declared by the preset itself, not re-exported from the component. 包装层自身声明的导出，不含转出的组件导出 */
function collectPresetExports(context: BuildContext, name: string): ExportEntry[] {
  const { config, cwd } = context;
  const entry = config.presets && resolveModule(path.join(cwd, 'index.ts'), `./${config.presets}/${name}`);

  if (!entry) return [];

  return [...collectExports(entry).values()].filter(item => item.file.startsWith(`${path.dirname(entry)}${path.sep}`));
}

/** Presets by component name, with the `ConfigProvider` key they read. 各组件包装层读取的 `ConfigProvider` 键名 */
function readConfigKeys(context: BuildContext, name: string) {
  const keys = new Map<string, string>();

  for (const item of collectPresetExports(context, name)) {
    const key = item.isType ? undefined : readConfigKey(item.file);

    if (key) keys.set(item.name, key);
  }

  return keys;
}

export function getKind(entry: ExportEntry): ExportData['kind'] {
  if (entry.isType) return 'type';
  if (/^use[A-Z]/.test(entry.name)) return 'hook';

  return /^[A-Z][a-z]|^[A-Z]{2,}[a-z]/.test(entry.name) ? 'component' : 'function';
}

function createExports(
  context: BuildContext,
  source: ComponentSource,
  entries: Map<string, ExportEntry>
): ExportData[] {
  const { config, cwd, entryExports } = context;
  const isSourceSupported = !source.isExtra && config.installs.some(item => item.type === 'source');
  const sourcePath = path.posix.join(path.basename(config.components), source.name);
  const presets = config.presets && path.resolve(cwd, config.presets) + path.sep;

  return [...entries.values()].flatMap(entry => {
    // Presets are not part of the copied source.
    // 包装层不在复制的源码中
    const isInSource = isSourceSupported && !(presets && entry.file.startsWith(presets));
    const packagePath = entryExports.find(item => item.exports.has(entry.name))?.path;

    if (!packagePath) {
      context.warnings.push(`${path.relative(cwd, source.dir)}: ${entry.name} is not exported from the package`);

      if (!isInSource) return [];
    }

    return {
      from: { ...(packagePath && { package: packagePath }), ...(isInSource && { source: sourcePath }) },
      kind: getKind(entry),
      name: entry.name
    };
  });
}

/** Append local helper files, so the example is complete. 附上示例用到的本地辅助文件，使示例完整 */
function readExampleCode(file: string) {
  const parts = [fs.readFileSync(file, 'utf-8').trim()];
  const files = new Set([file]);

  for (const current of files) {
    for (const [, specifier = ''] of fs.readFileSync(current, 'utf-8').matchAll(/from '(\.[^']+)'/g)) {
      const helper = resolveModule(current, specifier);

      if (helper && !files.has(helper)) {
        files.add(helper);
        parts.push(`// ${path.basename(helper)}\n${fs.readFileSync(helper, 'utf-8').trim()}`);
      }
    }
  }

  return parts.join('\n\n');
}

function createExamples(context: BuildContext, name: string, page: DocsPage | undefined): ExampleData[] {
  const { config, cwd } = context;

  if (!config.demos) return [];

  const files = fg.sync(config.demos.replace('{name}', name), { absolute: true, cwd }).toSorted();
  const helpers = new Set(
    files.flatMap(file =>
      [...fs.readFileSync(file, 'utf-8').matchAll(/from '(\.[^']+)'/g)].map(match =>
        resolveModule(file, match[1] ?? '')
      )
    )
  );

  return files
    .filter(file => !helpers.has(file))
    .map(file => {
      const exampleName = path.basename(file, path.extname(file));
      const title = page?.examples.get(exampleName);

      return { code: readExampleCode(file), name: exampleName, ...(title && { title: toText(title) }) };
    });
}

function createRelated(context: BuildContext, documents: Documents, targets: Set<string>): RelatedComponent[] {
  const related = new Map<string, LocalizedText>();

  for (const locale of LOCALES) {
    const document = documents[locale];

    for (const clause of document ? readRelated(document.intro) : []) {
      for (const name of clause.names) {
        if (!targets.has(name))
          context.errors.push(`${relative(context, document?.file ?? '')}: related component "${name}" does not exist`);

        const when = related.get(name) ?? {};

        related.set(name, { ...when, [locale]: when[locale] ? `${when[locale]} ${clause.text}` : clause.text });
      }
    }
  }

  if (documents.en && documents.zh) {
    for (const [name, when] of related) {
      if (!when.en || !when.zh) {
        context.warnings.push(
          `${relative(context, path.dirname(documents.en.file))}: related "${name}" is only in ${when.en ? 'README.md' : 'README_zh.md'}`
        );
      }
    }
  }

  return [...related].map(([name, when]) => ({ name, when }));
}

function createPitfalls(context: BuildContext, documents: Documents): LocalizedText[] {
  const lists = {
    en: readList(getSection(documents.en, NOTES_TITLES)),
    zh: readList(getSection(documents.zh, NOTES_TITLES))
  };

  if (documents.en && documents.zh && lists.en.length !== lists.zh.length) {
    context.errors.push(
      `${relative(context, path.dirname(documents.en.file))}: ${lists.en.length} notes in README.md, ${lists.zh.length} in README_zh.md`
    );
  }

  const count = Math.max(lists.en.length, lists.zh.length);

  return Array.from({ length: count }, (_, index) => ({
    ...(lists.en[index] && { en: lists.en[index] }),
    ...(lists.zh[index] && { zh: lists.zh[index] })
  }));
}

/**
 * Usage text. API parts that have no field of their own, such as data types, are appended. 用法正文，没有对应字段的 API
 * 内容（如数据类型）附在末尾
 */
function createDocs(document: SourceDocument, api: ReturnType<typeof readApiSections>) {
  const sections = document.sections.filter(item => item.title !== 'API' && !NOTES_TITLES.has(item.title));
  const parts = [document.intro, ...sections.map(item => `## ${item.title}\n\n${item.body}`)];

  if (api.intro || api.rest.length > 0) {
    const heading = detectLocale(document.intro) === 'zh' ? '补充 API' : 'More API';

    parts.push(`## ${heading}`, api.intro, ...api.rest.map(item => `### ${item.title}\n\n${item.body}`));
  }

  return flattenLinks(parts.filter(Boolean).join('\n\n'));
}

interface ApiSections {
  en: ReturnType<typeof readApiSections>;
  zh: ReturnType<typeof readApiSections>;
}

interface ApiSource {
  documents: Documents;
  entries: Map<string, ExportEntry>;
  /** Exported component names. 导出的组件名 */
  names: Set<string>;
  sections: ApiSections;
  source: ComponentSource;
}

function createApi(context: BuildContext, input: ApiSource): ApiData[] {
  const { documents, entries, names, sections, source } = input;
  const configKeys = source.isExtra ? new Map<string, string>() : readConfigKeys(context, source.name);
  const slots = createSlots({ en: sections.en.slots, zh: sections.zh.slots });
  const order = new Set([...sections.en.components.keys(), ...sections.zh.components.keys(), ...names]);
  const mainName = names.has(toPascalCase(source.name)) ? toPascalCase(source.name) : [...order][0];

  function createApiSlots(name: string, codeSlots: string[] = []) {
    if (name !== mainName || slots.length === 0) {
      return codeSlots.map(slot => slots.find(item => item.name === slot) ?? { name: slot });
    }

    const documented = slots.map(item => item.name);

    if (codeSlots.length > 0 && !isSameSet(documented, codeSlots)) {
      context.warnings.push(
        `${relative(context, source.dir)}: classNames slots documented as ${documented.join(', ')}, source has ${codeSlots.join(', ')}`
      );
    }

    return slots;
  }

  function createEntry(name: string): ApiData {
    const code = readComponentCode(context, name, entries.get(name));
    const bodies: LocalizedText = { en: sections.en.components.get(name), zh: sections.zh.components.get(name) };
    const configKey = configKeys.get(name);
    const apiSlots = createApiSlots(name, code.slots);
    const inherits = code.props?.inherits ?? [];
    const documented: LocalizedText = {};

    for (const locale of LOCALES) {
      const text = getApiText(bodies[locale]);

      if (text) documented[locale] = text;
    }

    const description = Object.keys(documented).length > 0 ? documented : toText(code.props?.description);

    for (const difference of findJsDocDifferences(code)) {
      context.warnings.push(`${relative(context, entries.get(name)?.file ?? source.dir)} ${name} ${difference}`);
    }

    return {
      ...(configKey && { configKey }),
      ...(Object.keys(description).length > 0 && { description }),
      ...(inherits.length > 0 && { inherits }),
      name,
      props: createProps(context, { bodies, code, documents, name }),
      ...(apiSlots.length > 0 && { slots: apiSlots })
    };
  }

  // Parts with nothing to describe, such as re-exported Radix roots, are only listed in `exports`.
  // 没有可说明内容的部件（如直接转出的 Radix Root）只列在 `exports` 中
  return [...order].map(createEntry).filter(item => item.props.length > 0 || item.description || item.inherits);
}

function createDescription(source: ComponentSource, documents: Documents, page: DocsPage | undefined): LocalizedText {
  if (source.description) return source.description;

  // The docs page is the only source, so use its frontmatter.
  // 只有文档页可用时，取其 frontmatter
  if (page && documents.zh?.file === page.file) return toText(page.description);

  return byLocale(documents, item => getFirstSentence(item.intro));
}

export function createComponent(context: BuildContext, source: ComponentSource, targets: Set<string>): ComponentData {
  const { config } = context;
  const page = readDocsPage(context, source.name);
  const documents = readDocuments(source.dir, page);
  const entry = resolveModule(path.join(source.dir, 'index.ts'), './index');

  if (!entry) throw new Error(`${relative(context, source.dir)}: index file not found`);

  if (!documents.en && !documents.zh && !source.isExtra) {
    context.warnings.push(`${relative(context, source.dir)}: no README or docs page`);
  }

  const entries = collectExports(entry);

  // A preset may add names of its own, such as `Kbd`.
  // 包装层可能新增自己的导出，如 `Kbd`
  for (const item of source.isExtra ? [] : collectPresetExports(context, source.name)) {
    if (!entries.has(item.name)) entries.set(item.name, item);
  }

  const exports = createExports(context, source, entries);
  const names = new Set(exports.filter(item => item.kind === 'component').map(item => item.name));
  const sections = { en: readApiSections(documents.en, names), zh: readApiSections(documents.zh, names) };
  const pitfalls = createPitfalls(context, documents);
  const related = createRelated(context, documents, targets);
  const docsPath =
    source.docsPath ?? (page && config.docs ? path.posix.join(config.docs.path, source.name) : undefined);

  function createTitle(document: SourceDocument) {
    return document.title.replace(/^\w+ (?=[\u4E00-\u9FFF])/, '') || toPascalCase(source.name);
  }

  return {
    api: createApi(context, { documents, entries, names, sections, source }),
    ...(page?.category && { category: page.category }),
    description: createDescription(source, documents, page),
    docs: {
      ...(documents.en && { en: createDocs(documents.en, sections.en) }),
      ...(documents.zh && { zh: createDocs(documents.zh, sections.zh) })
    },
    ...(docsPath && { docsPath }),
    examples: createExamples(context, source.name, page),
    exports,
    name: source.name,
    ...(pitfalls.length > 0 && { pitfalls }),
    ...(related.length > 0 && { related }),
    title: source.title ?? byLocale(documents, createTitle)
  };
}
