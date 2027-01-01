import type { ApiData, ComponentData, LibraryData, LocalizedText, PropData } from '../schema';

function getDistance(a: string, b: string) {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];

    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      current.push(Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + cost));
    }

    previous = current;
  }

  return previous[b.length]!;
}

/** Closest candidates to a misspelled name. 与拼错的名称最接近的候选 */
export function suggest(input: string, candidates: string[], limit = 3) {
  const value = normalizeName(input);
  const maxDistance = Math.max(2, Math.floor(value.length / 3));

  return [...new Set(candidates)]
    .map(name => {
      const target = normalizeName(name);
      const isPartial = value.length > 2 && (target.includes(value) || value.includes(target));

      return { distance: isPartial ? 0.5 : getDistance(value, target), name };
    })
    .filter(item => item.distance <= maxDistance)
    .toSorted((a, b) => a.distance - b.distance || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map(item => item.name);
}

/** Make `AlertDialog`, `alert-dialog` and `alert_dialog` compare equal. 让不同写法的同一名称可以相等比较 */
export function normalizeName(name: string) {
  return name.toLowerCase().replaceAll(/[\s_-]/g, '');
}

/** Find a component by its name or by anything it exports. 按组件名或其任一导出查找组件 */
export function findComponent(data: LibraryData, name: string): ComponentData | undefined {
  const value = normalizeName(name);

  return (
    data.components.find(item => normalizeName(item.name) === value) ??
    data.components.find(item => item.exports.some(entry => normalizeName(entry.name) === value))
  );
}

export function suggestComponents(data: LibraryData, name: string) {
  return suggest(
    name,
    data.components.map(item => item.name)
  );
}

export function findExample(component: ComponentData, name: string) {
  const value = normalizeName(name);

  // `ButtonLoading` can also be asked for as `loading`.
  // `ButtonLoading` 也可以用 `loading` 查询
  return (
    component.examples.find(item => normalizeName(item.name) === value) ??
    component.examples.find(item => normalizeName(item.name) === normalizeName(component.name) + value)
  );
}

export function findApi(data: LibraryData, name: string): ApiData | undefined {
  return data.components.flatMap(item => item.api).find(item => item.name === name);
}

/** Find a prop on a component, following what it inherits from other components. 查找组件的属性，包含从其他组件继承的 */
export function findProp(data: LibraryData, api: ApiData, name: string): PropData | undefined {
  const visited = new Set<string>();

  function search(current: ApiData): PropData | undefined {
    if (visited.has(current.name)) return undefined;

    visited.add(current.name);

    const own = current.props.find(item => item.name === name);

    if (own) return own;

    for (const source of current.inherits ?? []) {
      const parent = source.except?.includes(name) ? undefined : findApi(data, source.name);
      const inherited = parent && search(parent);

      if (inherited) return inherited;
    }

    return undefined;
  }

  return search(api);
}

export interface SearchResult {
  component: ComponentData;
  /** Fields that matched, most relevant first. 命中的字段，相关性高的在前 */
  matched: string[];
  score: number;
}

/** Results far below the best match are noise. 得分远低于最佳结果的视为噪音 */
const MIN_RELATIVE_SCORE = 0.25;

function flatten(texts: (LocalizedText | undefined)[]) {
  return texts
    .flatMap(text => [text?.en ?? '', text?.zh ?? ''])
    .join(' ')
    .toLowerCase();
}

/** Split a query into words; Chinese has no spaces, so it is split into pairs of characters. 拆分查询词，中文按相邻两字拆分 */
function getTerms(query: string) {
  const words = query.toLowerCase().match(/[a-z\d]+|[\u4E00-\u9FFF]+/g) ?? [];

  return [
    ...new Set(
      words.flatMap(word => {
        if (!/[\u4E00-\u9FFF]/.test(word) || word.length <= 2) return [word];

        return Array.from({ length: word.length - 1 }, (_, index) => word.slice(index, index + 2));
      })
    )
  ];
}

/** Rank components by how well they match a need such as "confirm before delete". 按需求描述对组件排序 */
export function searchComponents(data: LibraryData, query: string, limit = 8): SearchResult[] {
  const terms = getTerms(query);
  const whole = normalizeName(query);

  // Advice such as "to confirm a deletion, use AlertDialog" is written on the other component.
  // “需要确认时改用 AlertDialog”这类建议写在别的组件上
  const advice = new Map<string, LocalizedText[]>();

  for (const item of data.components.flatMap(component => component.related ?? [])) {
    advice.set(item.name, [...(advice.get(item.name) ?? []), item.when]);
  }

  const results = data.components
    .map(component => {
      const fields: [string, string, number][] = [
        ['name', `${component.name} ${flatten([component.title])}`.toLowerCase(), 8],
        ['exports', component.exports.map(item => item.name.toLowerCase()).join(' '), 4],
        ['keywords', (component.keywords ?? []).join(' ').toLowerCase(), 5],
        ['description', flatten([component.description]), 4],
        ['advice', flatten(advice.get(component.name) ?? []), 3],
        ['docs', flatten([component.docs]), 1]
      ];
      const scored = fields.map(([field, text, weight]) => ({
        field,
        score: weight * terms.filter(term => text.includes(term)).length
      }));
      const matched = scored.filter(item => item.score > 0).toSorted((a, b) => b.score - a.score);
      const exact = normalizeName(component.name) === whole ? 20 : 0;

      return {
        component,
        matched: matched.map(item => item.field),
        score: exact + matched.reduce((total, item) => total + item.score, 0)
      };
    })
    .filter(item => item.score > 0)
    .toSorted((a, b) => b.score - a.score || a.component.name.localeCompare(b.component.name));
  const minScore = (results[0]?.score ?? 0) * MIN_RELATIVE_SCORE;

  return results.filter(item => item.score >= minScore).slice(0, limit);
}
