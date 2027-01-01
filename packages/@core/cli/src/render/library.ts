import type { SearchResult } from '../query';
import type { ComponentData, GuideData, InstallType, LibraryData, Locale, TokenData } from '../schema';
import { renderConfigKey, renderPropsTable, renderSlots } from './component';
import { getImportPath } from './imports';
import { getLabels, joinBlocks, pickText, renderTable } from './text';

function renderComponentList(components: ComponentData[], locale: Locale) {
  return components.map(item => `- \`${item.name}\`: ${pickText(item.description, locale)}`).join('\n');
}

export function renderList(components: ComponentData[], locale: Locale) {
  const groups = new Map<string, ComponentData[]>();

  for (const item of components) {
    const category = item.category ?? '';

    groups.set(category, [...(groups.get(category) ?? []), item]);
  }

  return joinBlocks([
    `# ${getLabels(locale).components}`,
    ...[...groups]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([category, items]) => joinBlocks([category && `## ${category}`, renderComponentList(items, locale)]))
  ]);
}

export function renderSearch(results: SearchResult[], locale: Locale) {
  const lines = results.map(({ component, matched }) => {
    return `- \`${component.name}\`: ${pickText(component.description, locale)} (${matched.join(', ')})`;
  });

  return lines.join('\n');
}

/** Props that control appearance: those with fixed values, and the class name props. 控制外观的属性：有固定可选值的，以及类名属性 */
const STYLE_PROPS = /^(?:className|classNames|color|radius|shadow|shape|size|theme|variant)$/;

export function getStyling(component: ComponentData) {
  return component.api
    .map(item => ({ ...item, props: item.props.filter(prop => STYLE_PROPS.test(prop.name)) }))
    .filter(item => item.props.length > 0 || item.slots?.length);
}

export function renderStyling(component: ComponentData, install: InstallType, locale: Locale) {
  const labels = getLabels(locale);
  const sourceExport = component.exports.find(item => item.kind === 'component' && item.from.source);
  const sourcePath = sourceExport && getImportPath(sourceExport, 'source');

  return joinBlocks([
    `# ${pickText(component.title, locale) || component.name}: ${labels.styling}`,
    install === 'source' && sourcePath && labels.sourceStyles.replace('{path}', sourcePath),
    ...getStyling(component).map(item =>
      joinBlocks([
        `## ${item.name}`,
        item.props.length > 0 && renderPropsTable(item.props, locale),
        renderSlots(item, locale),
        renderConfigKey(item, install, locale)
      ])
    )
  ]);
}

export function renderTokens(tokens: TokenData[], locale: Locale) {
  const labels = getLabels(locale);
  const groups = [...new Set(tokens.map(item => item.group))];

  return joinBlocks([
    `# ${labels.tokens}`,
    ...groups.map(group => {
      const items = tokens.filter(item => item.group === group);
      const rows = items.map(item => [
        `\`${item.name}\``,
        `\`${item.value}\``,
        item.dark ? `\`${item.dark}\`` : '-',
        pickText(item.description, locale)
      ]);

      return `## ${group}\n\n${renderTable([labels.name, labels.value, labels.dark, labels.description], rows)}`;
    })
  ]);
}

export function renderGuideList(guides: GuideData[], locale: Locale) {
  return guides
    .map(item => `- \`${item.name}\`: ${pickText(item.description, locale) || pickText(item.title, locale)}`)
    .join('\n');
}

/** Second-level headings of a guide, ignoring code blocks. 指南的二级标题，忽略代码块 */
export function getSections(content: string) {
  const sections: { body: string; title: string }[] = [];
  let inFence = false;

  for (const line of content.split('\n')) {
    if (/^\s*```/.test(line)) inFence = !inFence;

    const heading = inFence ? null : /^##\s+(.+?)\s*$/.exec(line);

    if (heading) sections.push({ body: line, title: heading[1]! });
    else if (sections.length > 0) sections.at(-1)!.body += `\n${line}`;
  }

  return sections.map(item => ({ ...item, body: item.body.trim() }));
}

export function getCategories(data: LibraryData) {
  return [...new Set(data.components.flatMap(item => item.category ?? []))].toSorted();
}
