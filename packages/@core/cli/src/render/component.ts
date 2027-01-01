import type { ApiData, ComponentData, ExampleData, InstallType, LibraryInfo, Locale, PropData } from '../schema';
import { renderImports, rewriteImports } from './imports';
import { getLabels, joinBlocks, pickText, renderTable } from './text';

export interface RenderOptions {
  /** All components of the library, to rewrite imports of other components. 库内全部组件，用于改写对其他组件的引入 */
  components?: ComponentData[];
  /** Include example code. Default is true. 是否包含示例代码，默认包含 */
  examples?: boolean;
  /** How the project uses the library. Default is `package`. 项目使用组件库的方式，默认 `package` */
  install?: InstallType;
  locale?: Locale;
}

/** Headings rendered from structured data, so they are dropped from the Markdown body. 已由结构化数据输出的章节，正文中不再重复 */
const STRUCTURED_SECTIONS = /^(?:api|notes|pitfalls|注意事项)$/i;

function code(value: string) {
  return value ? `\`${value}\`` : '';
}

/** Drop the page title and the sections rendered elsewhere. 去掉页面标题和在别处输出的章节 */
function getUsageBody(docs: string, hasPitfalls: boolean) {
  const lines: string[] = [];
  let inFence = false;
  let skipping = false;

  for (const line of docs.trim().split('\n')) {
    if (/^\s*```/.test(line)) inFence = !inFence;

    const heading = inFence ? null : /^(#{1,2})\s+(.+?)\s*$/.exec(line);

    if (heading) {
      const title = heading[2] ?? '';
      const isStructured = STRUCTURED_SECTIONS.test(title) && (hasPitfalls || /^api$/i.test(title));

      skipping = isStructured;
    }

    // Only the title line itself is dropped; the text below it stays.
    // 只去掉标题行本身，标题下的正文保留
    const isPageTitle = heading?.[1] === '#';

    if (!skipping && !isPageTitle) lines.push(line);
  }

  return lines.join('\n').trim();
}

export function renderPropType(prop: PropData) {
  return code(prop.values?.length ? prop.values.map(value => `'${stripQuotes(value)}'`).join(' | ') : prop.type);
}

export function stripQuotes(value: string) {
  return value.replace(/^(['"])(.*)\1$/, '$2');
}

function renderPropDescription(prop: PropData, locale: Locale) {
  const labels = getLabels(locale);
  const description = pickText(prop.description, locale);

  if (!prop.deprecated) return description;

  return `**${labels.deprecated}**: ${pickText(prop.deprecated.message, locale)} ${description}`.trim();
}

export function renderPropsTable(props: PropData[], locale: Locale) {
  const labels = getLabels(locale);

  return renderTable(
    [labels.prop, labels.type, labels.default, labels.description],
    props.map(prop => [
      code(prop.name),
      renderPropType(prop),
      code(prop.default ?? '') || (prop.required ? labels.required : '-'),
      renderPropDescription(prop, locale)
    ])
  );
}

export function renderSlots(api: ApiData, locale: Locale) {
  if (!api.slots?.length) return '';

  const labels = getLabels(locale);
  const items = api.slots.map(slot => {
    const description = pickText(slot.description, locale);

    return description ? `- \`${slot.name}\`: ${description}` : `- \`${slot.name}\``;
  });

  return `${labels.slots}:\n\n${items.join('\n')}`;
}

export function renderInherits(api: ApiData, locale: Locale) {
  if (!api.inherits?.length) return '';

  const labels = getLabels(locale);
  const sources = api.inherits.map(item => {
    const except = item.except?.length ? ` (${labels.except} ${item.except.map(code).join(', ')})` : '';

    return `${code(item.name)}${except}`;
  });

  return `${labels.accepts}: ${sources.join(', ')}`;
}

export function renderConfigKey(api: ApiData, install: InstallType, locale: Locale) {
  // Copied source has no config layer.
  // 拷贝的源码不含配置层
  if (!api.configKey || install === 'source') return '';

  return getLabels(locale).config.replace('{key}', api.configKey);
}

function renderApi(api: ApiData, install: InstallType, locale: Locale) {
  return joinBlocks([
    `### ${api.name}`,
    pickText(api.description, locale),
    renderInherits(api, locale),
    api.props.length > 0 && renderPropsTable(api.props, locale),
    renderSlots(api, locale),
    renderConfigKey(api, install, locale)
  ]);
}

export function renderExample(example: ExampleData, library: LibraryInfo, options: RenderOptions = {}) {
  const { locale = 'en' } = options;
  const source = rewriteImports(example.code, library, options);

  return joinBlocks([
    `### ${pickText(example.title, locale) || example.name}`,
    pickText(example.description, locale),
    `\`\`\`tsx\n${source.trim()}\n\`\`\``
  ]);
}

/** Full Markdown reference of a component. 组件的完整 Markdown 说明 */
export function renderComponent(component: ComponentData, library: LibraryInfo, options: RenderOptions = {}) {
  const { components = [component], examples = true, install = 'package', locale = 'en' } = options;
  const labels = getLabels(locale);

  const pitfalls = (component.pitfalls ?? []).map(item => `- ${pickText(item, locale)}`);
  const related = (component.related ?? []).map(item => `- \`${item.name}\`: ${pickText(item.when, locale)}`);
  const imports = renderImports(component, install);
  const usage = rewriteImports(getUsageBody(pickText(component.docs, locale), pitfalls.length > 0), library, {
    components,
    install,
    locale
  });
  const description = pickText(component.description, locale);
  const api = component.api.filter(
    item => item.props.length > 0 || item.slots?.length || item.inherits?.length || item.description
  );

  return `${joinBlocks([
    `# ${pickText(component.title, locale) || component.name}`,
    // The usage often opens with the same sentence.
    // 正文常以同一句话开头
    !usage.startsWith(description) && description,
    install === 'source' && `> ${labels.localSource}`,
    imports && `\`\`\`tsx\n${imports}\n\`\`\``,
    pitfalls.length > 0 && `## ${labels.pitfalls}\n\n${pitfalls.join('\n')}`,
    related.length > 0 && `## ${labels.related}\n\n${related.join('\n')}`,
    usage,
    api.length > 0 && `## API`,
    ...api.map(item => renderApi(item, install, locale)),
    examples && component.examples.length > 0 && `## ${labels.examples}`,
    ...(examples ? component.examples.map(item => renderExample(item, library, { components, install, locale })) : [])
  ])}\n`;
}
