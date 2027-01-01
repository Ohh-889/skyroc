import fs from 'node:fs';
import path from 'node:path';

import { findComponent, findExample, searchComponents, suggest, suggestComponents } from '../query';
import { renderComponent, renderExample } from '../render/component';
import { renderImports } from '../render/imports';
import {
  getCategories,
  getSections,
  getStyling,
  renderGuideList,
  renderList,
  renderSearch,
  renderStyling,
  renderTokens
} from '../render/library';
import { getLabels, joinBlocks, pickText } from '../render/text';
import type { LibraryContext } from '../resolve';
import { CliError } from '../resolve/errors';
import { detectPackageManager } from '../resolve/project';

/** Answer to a query, shared by the CLI and the MCP server. 查询结果，CLI 与 MCP 共用 */
export interface QueryResult {
  /** Structured form, for `--format json`. 结构化结果，用于 `--format json` */
  data: unknown;
  markdown: string;
}

function didYouMean(names: string[], fallback: string) {
  return names.length > 0 ? `Did you mean ${names.map(name => `"${name}"`).join(' or ')}?` : fallback;
}

export function requireComponent(context: LibraryContext, name: string) {
  const component = findComponent(context.data, name);

  if (component) return component;

  throw new CliError(
    `Unknown component "${name}" in ${context.entry.name}.`,
    didYouMean(suggestComponents(context.data, name), 'List or search the components to find the right name.')
  );
}

export function listComponents(context: LibraryContext, category?: string): QueryResult {
  const { locale } = context;
  const { components } = context.data;
  const items = category
    ? components.filter(item => item.category?.toLowerCase() === category.toLowerCase())
    : components;

  if (category && items.length === 0) {
    throw new CliError(`Unknown category "${category}".`, `Available: ${getCategories(context.data).join(', ')}.`);
  }

  return {
    data: items.map(item => ({ category: item.category, description: item.description, name: item.name })),
    markdown: renderList(items, locale)
  };
}

export function searchLibrary(context: LibraryContext, query: string): QueryResult {
  const { locale } = context;
  const results = searchComponents(context.data, query);

  return {
    data: results.map(({ component, matched, score }) => ({
      description: component.description,
      matched,
      name: component.name,
      score
    })),
    markdown:
      results.length > 0
        ? renderSearch(results, locale)
        : `No component matches "${query}". Try other words, or list all components.`
  };
}

export function getComponentInfo(context: LibraryContext, name: string, examples = false): QueryResult {
  const { locale } = context;
  const component = requireComponent(context, name);
  const { data, install } = context;
  const { api, examples: allExamples, ...rest } = component;

  // Copied source has no config layer, so its keys would mislead.
  // 拷贝的源码不含配置层，保留键名会误导
  const visibleApi = install === 'source' ? api.map(({ configKey: _, ...item }) => item) : api;
  const exampleNames = allExamples.map(item => item.name);
  const footer =
    !examples &&
    exampleNames.length > 0 &&
    `${getLabels(locale).examples}: ${exampleNames.map(item => `\`${item}\``).join(', ')}`;

  return {
    data: { ...rest, api: visibleApi, examples: examples ? allExamples : exampleNames },
    markdown: joinBlocks([
      renderComponent(component, data.library, { components: data.components, examples, install, locale }).trim(),
      footer
    ])
  };
}

export function getExamples(context: LibraryContext, name: string, example?: string): QueryResult {
  const { locale } = context;
  const component = requireComponent(context, name);
  const { data, install } = context;
  const match = example ? findExample(component, example) : undefined;

  if (example && !match) {
    const names = component.examples.map(item => item.name);

    throw new CliError(
      `Unknown example "${example}" of ${component.name}.`,
      didYouMean(suggest(example, names), names.length > 0 ? `Available: ${names.join(', ')}.` : 'It has no examples.')
    );
  }

  const items = match ? [match] : component.examples;
  const options = { components: data.components, install, locale };

  return {
    data: items,
    markdown:
      items.length > 0
        ? joinBlocks(items.map(item => renderExample(item, data.library, options)))
        : getLabels(locale).noExamples
  };
}

export function getComponentStyling(context: LibraryContext, name: string): QueryResult {
  const { locale } = context;
  const component = requireComponent(context, name);

  return {
    data: getStyling(component).map(({ configKey, ...item }) =>
      context.install === 'source' ? item : { ...item, configKey }
    ),
    markdown: renderStyling(component, context.install, locale)
  };
}

export function getTokens(context: LibraryContext, group?: string): QueryResult {
  const { locale } = context;
  const { tokens } = context.data;
  const items = group ? tokens.filter(item => item.group === group) : tokens;

  if (group && items.length === 0) {
    const groups = [...new Set(tokens.map(item => item.group))];

    throw new CliError(
      `Unknown token group "${group}".`,
      groups.length > 0 ? `Available: ${groups.join(', ')}.` : 'This version contains no tokens.'
    );
  }

  return { data: items, markdown: renderTokens(items, locale) };
}

/** Read a guide, or one of its sections. Without a name, list the guides. 读取指南或其中一节，不传名称时列出全部 */
export function getGuide(context: LibraryContext, name?: string, section?: string): QueryResult {
  const { locale } = context;
  const { guides } = context.data;

  if (!name) {
    return {
      data: guides.map(item => ({ description: item.description, name: item.name, title: item.title })),
      markdown: renderGuideList(guides, locale) || 'This version contains no guides.'
    };
  }

  const guide = guides.find(item => item.name === name);

  if (!guide) {
    const names = guides.map(item => item.name);

    throw new CliError(
      `Unknown guide "${name}".`,
      didYouMean(
        suggest(name, names),
        names.length > 0 ? `Available: ${names.join(', ')}.` : 'This version contains no guides.'
      )
    );
  }

  const content = pickText(guide.content, locale);

  if (!section) return { data: { ...guide, content }, markdown: content };

  const sections = getSections(content);
  const value = section.toLowerCase();
  const match =
    sections.find(item => item.title.toLowerCase() === value) ??
    sections.find(item => item.title.toLowerCase().includes(value));

  if (!match) {
    throw new CliError(
      `Unknown section "${section}" of ${name}.`,
      `Available: ${sections.map(item => item.title).join(', ')}.`
    );
  }

  return { data: match, markdown: match.body };
}

const ADD_COMMANDS = { bun: 'bun add', npm: 'npm install', pnpm: 'pnpm add', yarn: 'yarn add' };
const RUN_COMMANDS = { bun: 'bunx', npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx' };

export function getInstall(context: LibraryContext, name?: string): QueryResult {
  const { cwd, data, entry, install } = context;
  const component = name ? requireComponent(context, name) : undefined;
  const method = data.library.installs.find(item => item.type === install);

  if (!method) throw new CliError(`${entry.name} cannot be installed as "${install}".`);

  if (method.type === 'source' && !component) {
    throw new CliError('A component name is required to copy its source.', 'For example: skyroc install button');
  }

  const manager = detectPackageManager(cwd);
  const command =
    method.type === 'package'
      ? `${ADD_COMMANDS[manager]} ${method.packages.join(' ')}`
      : `${RUN_COMMANDS[manager]} shadcn@latest add ${method.registry.replace('{name}', component?.name ?? '')}`;
  const css = entry.css
    .filter(item => !item.install || item.install === install)
    .map(item => item.directive.replace(/ (.+)$/, " '$1';"));
  const imports = component ? renderImports(component, install) : '';

  return {
    data: { command, css, imports, install },
    markdown: joinBlocks([
      `\`\`\`bash\n${command}\n\`\`\``,
      `Main CSS file:\n\n\`\`\`css\n${css.join('\n')}\n\`\`\``,
      imports && `\`\`\`tsx\n${imports}\n\`\`\``
    ])
  };
}

function compareVersions(a: string, b: string) {
  const [left, right] = [a, b].map(item => item.replace(/^v/, '').split(/[.-]/).map(Number));

  for (let index = 0; index < 3; index += 1) {
    const difference = (left?.[index] ?? 0) - (right?.[index] ?? 0);

    if (difference) return difference;
  }

  return 0;
}

export interface ChangelogOptions {
  /** Versions after this one. 该版本之后（不含） */
  from?: string;
  /** Keep only entries that mention this component. 只保留提到该组件的条目 */
  name?: string;
  /** Up to and including this version. 截止到该版本（含） */
  to?: string;
}

export function getChangelog(context: LibraryContext, options: ChangelogOptions): QueryResult {
  const { locale } = context;
  const { from, name, to } = options;
  const { entry, packageDir } = context;
  const files = locale === 'zh' ? ['CHANGELOG_ZH.md', 'CHANGELOG.md'] : ['CHANGELOG.md'];
  const file = packageDir && files.map(item => path.join(packageDir, item)).find(item => fs.existsSync(item));

  if (!file) {
    return {
      data: null,
      markdown: `No changelog is available: ${packageDir ? `the installed ${entry.package} does not include one` : `${entry.package} is not installed`}. Read it in the repository.`
    };
  }

  const component = name ? requireComponent(context, name) : undefined;
  const mentions = component && [component.name, ...component.exports.map(item => item.name)];
  const sections = getSections(fs.readFileSync(file, 'utf-8'))
    .filter(item => !from || compareVersions(item.title, from) > 0)
    .filter(item => !to || compareVersions(item.title, to) <= 0)
    .map(item => {
      if (!mentions) return item;

      const lines = item.body
        .split('\n')
        .filter(line => /^\s*- /.test(line) && mentions.some(word => new RegExp(`\\b${word}\\b`, 'i').test(line)));

      return { ...item, body: lines.length > 0 ? `## ${item.title}\n\n${lines.join('\n')}` : '' };
    })
    .filter(item => item.body);

  return {
    data: sections.map(item => ({ content: item.body, version: item.title })),
    markdown: joinBlocks(sections.map(item => item.body)) || 'No matching changes.'
  };
}
