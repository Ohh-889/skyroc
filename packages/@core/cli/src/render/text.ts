import type { Locale, LocalizedText } from '../schema';

/** Read text in a language, falling back to the other. 按语言读取文案，缺失时回退到另一种 */
export function pickText(text: LocalizedText | undefined, locale: Locale = 'en') {
  if (!text) return '';

  return text[locale] || text.en || text.zh || '';
}

/** Headings and phrases written by the renderer. 渲染器自身输出的标题和短语 */
const LABELS = {
  en: {
    accepts: 'Also accepts the props of',
    allowed: 'Allowed values',
    category: 'Category',
    components: 'Components',
    config: 'Global defaults: the `{key}` prop of `ConfigProvider`.',
    dark: 'Dark',
    default: 'Default',
    deprecated: 'Deprecated',
    description: 'Description',
    examples: 'Examples',
    except: 'except',
    install: 'Install',
    localSource:
      'The code was copied into this project, so the local source is the reference. This data may differ from it.',
    name: 'Name',
    noExamples: 'No examples.',
    notInSource: 'Not part of the copied source; only available in the npm package.',
    pitfalls: 'Pitfalls',
    prop: 'Prop',
    props: 'Props',
    related: 'Related components',
    required: 'required',
    slots: 'Slots of `classNames`',
    sourceStyles:
      'The styles are in `{path}`; edit the `*-variants.ts` file there to change them for the whole project.',
    styling: 'styling',
    tokens: 'Tokens',
    type: 'Type',
    usage: 'Usage',
    value: 'Value'
  },
  zh: {
    accepts: '同时支持以下属性',
    allowed: '可选值',
    category: '分类',
    components: '组件',
    config: '全局默认值：通过 `ConfigProvider` 的 `{key}` 设置。',
    dark: '深色',
    default: '默认值',
    deprecated: '已废弃',
    description: '说明',
    examples: '示例',
    except: '除',
    install: '安装',
    localSource: '源码已拷贝到本项目，请以本地源码为准，这里的数据可能与它不同。',
    name: '名称',
    noExamples: '暂无示例。',
    notInSource: '拷贝的源码中不含此项，仅 npm 包提供。',
    pitfalls: '注意事项',
    prop: '属性',
    props: '属性',
    related: '相关组件',
    required: '必填',
    slots: '`classNames` 可用的部位',
    sourceStyles: '样式在 `{path}` 中，修改其中的 `*-variants.ts` 会影响整个项目。',
    styling: '样式',
    tokens: '设计令牌',
    type: '类型',
    usage: '用法',
    value: '值'
  }
} satisfies Record<Locale, Record<string, string>>;

export type Labels = (typeof LABELS)['en'];

export function getLabels(locale: Locale = 'en'): Labels {
  return LABELS[locale];
}

/** Escape a table cell. 转义表格单元格 */
function escapeCell(value: string) {
  return value.replaceAll(/\s*\n\s*/g, ' ').replaceAll(/(?<!\\)\|/g, '\\|');
}

export function renderTable(headers: string[], rows: string[][]) {
  const lines = [headers, headers.map(() => '---'), ...rows];

  return lines.map(cells => `| ${cells.map(escapeCell).join(' | ')} |`).join('\n');
}

export function joinBlocks(blocks: (string | false | undefined)[]) {
  return blocks.filter(Boolean).join('\n\n');
}
