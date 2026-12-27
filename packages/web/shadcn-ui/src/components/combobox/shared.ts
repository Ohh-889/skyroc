import type { ComboboxGroupData, ComboboxItemData, ComboboxOptionData } from './types';

export function isGroup(item: ComboboxItemData): item is ComboboxGroupData {
  return 'children' in item;
}

export function findOption(items: ComboboxItemData[], value: string) {
  return items.flatMap(item => (isGroup(item) ? item.children : [item])).find(option => option.value === value);
}

/**
 * Cmdk filters by value and keywords; string labels are added to the keywords so users can search by the visible text.
 *
 * Cmdk 按 value + keywords 过滤；把字符串形式的 label 也加进 keywords，让用户能按显示文字搜索。
 */
export function getKeywords(option: ComboboxOptionData) {
  return typeof option.label === 'string' ? [option.label, ...(option.keywords ?? [])] : option.keywords;
}
