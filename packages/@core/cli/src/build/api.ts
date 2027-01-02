import type { Locale, LocalizedText, PropData } from '../schema';
import { type BuildContext, type Documents, LOCALES, relative, toText } from './context';
import { type Table, flattenLinks, renderTable, splitTables } from './markdown';
import { type ExportEntry, type ModuleData, readModule, readPropDefaults, resolveModule } from './modules';
import { type MemberData, type PropsData, findDeclaration, readProps, resolveRecordKeys } from './types';

const PROP_HEADERS = new Set(['Prop', '属性']);

const DEFAULT_HEADERS = new Set(['Default', '默认值']);

const TYPE_HEADERS = new Set(['Type', '类型']);

const REQUIRED = /\s*\((?:always )?required\)|^Required[.,;]\s*|^必填[，。；]?\s*|（必填）/;

/** Default column of a required prop. 必填属性在默认值一列的写法 */
const REQUIRED_DEFAULTS = new Set(['Required', '必填']);

/** Generic props that need no documentation of their own. 无需单独说明的通用属性 */
const COMMON_PROPS = new Set(['asChild', 'children', 'className', 'ref', 'size']);

/** Type of an inherited prop until it is looked up. 继承属性在查到类型之前的占位 */
export const UNKNOWN_TYPE = 'unknown';

function stripCode(cell: string) {
  return cell.replace(/^`(.*)`$/, '$1');
}

function isPropTable(table: Table) {
  return (
    PROP_HEADERS.has(table.headers[0] ?? '') &&
    table.headers.some(item => TYPE_HEADERS.has(item) || DEFAULT_HEADERS.has(item))
  );
}

interface PropRow {
  default?: string;
  description?: string;
  hasLiteralDefault: boolean;
  required: boolean;
  type?: string;
}

function readPropRows(tables: Table[]) {
  const rows = new Map<string, PropRow>();

  for (const table of tables.filter(isPropTable)) {
    const typeIndex = table.headers.findIndex(item => TYPE_HEADERS.has(item));
    const defaultIndex = table.headers.findIndex(item => DEFAULT_HEADERS.has(item));
    const descriptionIndex = table.headers.findIndex(item => item === 'Description' || item === '说明');

    for (const cells of table.rows) {
      const description = cells[descriptionIndex] ?? '';
      const value = cells[defaultIndex] ?? '-';
      const isRequired = REQUIRED_DEFAULTS.has(value);

      // One row may cover several props, such as `leading` / `trailing`.
      // 一行可能包含多个属性，如 `leading` / `trailing`
      for (const [, name = ''] of (cells[0] ?? '').matchAll(/`([^`]+)`/g)) {
        rows.set(name, {
          default: value === '-' || isRequired ? undefined : stripCode(value),
          description: flattenLinks(description.replace(REQUIRED, '')) || undefined,
          hasLiteralDefault: /^`[^`]*`$/.test(value),
          required: isRequired || REQUIRED.test(description),
          type: typeIndex === -1 ? undefined : stripCode(cells[typeIndex] ?? '')
        });
      }
    }
  }

  return rows;
}

function readLiteralUnion(type: string): string[] | undefined {
  const parts = type.split('|').map(item => item.trim());

  return parts.every(item => /^'[^']*'$/.test(item)) ? parts.map(item => item.slice(1, -1)) : undefined;
}

export function isSameSet(first: string[], second: string[]) {
  return first.length === second.length && first.every(item => second.includes(item));
}

function normalizeLiteral(value: string) {
  return value.replace(/^["'](.*)["']$/, '$1');
}

export interface ComponentCode {
  /** Defaults that the implementation applies. 实现中实际生效的默认值 */
  defaults: Record<string, string>;
  props?: PropsData;
  slots?: string[];
}

/**
 * Props of a component that takes those of another one, such as `Kbd` with `KeyboardKeyProps`.
 *
 * 直接使用其他组件 Props 的组件，如接收 `KeyboardKeyProps` 的 `Kbd`。
 */
function readParameterProps(context: BuildContext, module: ModuleData): PropsData | undefined {
  const name = /\(props: (\w+)Props\)/.exec(module.code)?.[1];

  if (!name || !context.componentNames.has(name)) return undefined;

  return { inherits: [{ name }], isPartial: true, members: new Map() };
}

export function readComponentCode(context: BuildContext, name: string, entry: ExportEntry | undefined): ComponentCode {
  if (!entry?.file.endsWith('.tsx') && !entry?.file.endsWith('.ts')) return { defaults: {} };

  const module = readModule(entry.file);
  const types = resolveModule(entry.file, './types');
  const owner = types ? readModule(types) : module;
  const props =
    readProps(owner, `${name}Props`, context.componentNames) ??
    readProps(module, `${name}Props`, context.componentNames) ??
    readParameterProps(context, module);
  const camelName = `${name[0]?.toLowerCase()}${name.slice(1)}Variants`;
  const defaults: Record<string, string> = {};

  for (const binding of module.imports.values()) {
    if (binding.imported === camelName) {
      const file = resolveModule(entry.file, binding.specifier);

      Object.assign(defaults, file && readModule(file).variants.get(camelName)?.defaults);
    }
  }

  Object.assign(defaults, entry.file.endsWith('.tsx') && readPropDefaults(entry.file));

  const slotsType = findDeclaration(owner, `${name}Props`);
  const classNames = slotsType?.node.body?.body.find(
    (item: { key?: { name?: string } }) => item.key?.name === 'classNames'
  );
  const annotation = classNames?.typeAnnotation?.typeAnnotation;

  return { defaults, props, slots: slotsType && annotation && resolveRecordKeys(slotsType.module, annotation) };
}

interface ApiInput {
  bodies: LocalizedText;
  code: ComponentCode;
  documents: Documents;
  /** Component name. 组件名 */
  name: string;
}

/** Differences between a documented prop and the source. 文档中的属性与源码的差异 */
function findDifferences(name: string, row: PropRow, code: ComponentCode): string[] {
  const member = code.props?.members.get(name);
  const documented = row.type ? readLiteralUnion(row.type) : undefined;
  const codeDefault = code.defaults[name];
  const differences: string[] = [];

  if (documented && member?.values && !isSameSet(documented, member.values)) {
    differences.push(`documented as ${documented.join(' | ')}, source has ${member.values.join(' | ')}`);
  }

  if (codeDefault && row.hasLiteralDefault && normalizeLiteral(row.default ?? '') !== normalizeLiteral(codeDefault)) {
    differences.push(`default documented as ${row.default}, source has ${codeDefault}`);
  }

  if (row.required && member?.optional) differences.push('documented as required, optional in the types');

  if (code.props && !member && !code.props.isPartial && code.props.inherits.length === 0) {
    differences.push('documented, but not found in the types');
  }

  return differences;
}

/** Values listed in JSDoc as "(e.g., a, b)" must exist. JSDoc 中以「(e.g., a, b)」列出的取值必须存在 */
export function findJsDocDifferences(code: ComponentCode): string[] {
  return [...(code.props?.members.values() ?? [])].flatMap(({ description = '', name, values }) => {
    const examples = /\(e\.g\.,? ([^)]+)\)/.exec(description)?.[1]?.split(/,\s*(?:or )?|\s+or\s+/) ?? [];
    const words = examples.map(item => item.replace(/['"`]/g, '').trim()).filter(item => /^[\w-]+$/.test(item));
    const unknown = values ? words.filter(item => !values.includes(item)) : [];

    return unknown.length > 0
      ? [`\`${name}\`: JSDoc mentions ${unknown.join(', ')}, allowed values are ${values?.join(' | ')}`]
      : [];
  });
}

type LocalizedRows = Record<Locale, Map<string, PropRow>>;

function createRowDescription(name: string, rows: LocalizedRows) {
  const description: LocalizedText = {};

  for (const locale of LOCALES) {
    const text = rows[locale].get(name)?.description;

    if (text) description[locale] = text;
  }

  return description;
}

function createDocumentedProp(name: string, rows: LocalizedRows, code: ComponentCode): PropData {
  const row = rows.en.get(name) ?? rows.zh.get(name);
  const member = code.props?.members.get(name);
  const values = member?.values ?? (row?.type ? readLiteralUnion(row.type) : undefined);
  const defaultValue = row?.default ?? code.defaults[name];

  return {
    ...(defaultValue && { default: defaultValue }),
    description: createRowDescription(name, rows),
    name,
    required: Boolean(row?.required) || member?.optional === false,
    type: row?.type ?? member?.type ?? UNKNOWN_TYPE,
    ...(values && { values })
  };
}

function createMemberProp(member: MemberData, code: ComponentCode): PropData {
  const defaultValue = code.defaults[member.name];

  return {
    ...(defaultValue && { default: defaultValue }),
    description: toText(member.description),
    name: member.name,
    required: !member.optional,
    type: member.type,
    ...(member.values && { values: member.values })
  };
}

function warnAboutProps(context: BuildContext, input: ApiInput, rows: LocalizedRows) {
  const { code, documents, name } = input;
  const names = new Set([...rows.en.keys(), ...rows.zh.keys()]);

  for (const locale of LOCALES) {
    const document = documents[locale];

    for (const [prop, row] of document ? rows[locale] : []) {
      for (const difference of findDifferences(prop, row, code)) {
        context.warnings.push(`${relative(context, document?.file ?? '')} ${name} \`${prop}\`: ${difference}`);
      }
    }
  }

  if (rows.en.size > 0 && rows.zh.size > 0) {
    const missing = [...names].filter(item => !rows.en.has(item) || !rows.zh.has(item));

    if (missing.length > 0) {
      context.warnings.push(`${name}: props documented in one language only: ${missing.join(', ')}`);
    }
  }

  // Components without a prop table are not documented prop by prop.
  // 没有属性表的组件本就不逐项说明
  if (names.size === 0) return;

  const text = Object.values(documents)
    .flatMap(item => [item.intro, ...item.sections.map(section => section.body)])
    .join('\n');

  const undocumented = [...(code.props?.members.keys() ?? [])].filter(
    item => !names.has(item) && !COMMON_PROPS.has(item) && !text.includes(`\`${item}\``)
  );

  if (undocumented.length > 0) {
    context.warnings.push(`${name}: in the types but not in the docs: ${undocumented.join(', ')}`);
  }
}

export function createProps(context: BuildContext, input: ApiInput): PropData[] {
  const { bodies, code } = input;
  const rows: LocalizedRows = {
    en: readPropRows(splitTables(bodies.en ?? '').tables),
    zh: readPropRows(splitTables(bodies.zh ?? '').tables)
  };
  const names = new Set([...rows.en.keys(), ...rows.zh.keys()]);
  const members = [...(code.props?.members.values() ?? [])].filter(item => !names.has(item.name));

  warnAboutProps(context, input, rows);

  const props = [
    ...[...names].map(item => createDocumentedProp(item, rows, code)),
    ...members.map(item => createMemberProp(item, code))
  ];

  if (!code.props?.inherits.some(item => context.componentNames.has(item.name))) return props;

  // Such as the `variant` default of `ButtonIcon`; the type comes from the inherited component.
  // 如 `ButtonIcon` 的 `variant` 默认值，类型取自被继承的组件
  const overrides = Object.entries(code.defaults)
    .filter(([prop]) => !props.some(item => item.name === prop))
    .map(([prop, value]) => ({ default: value, description: {}, name: prop, required: false, type: UNKNOWN_TYPE }));

  return [...props, ...overrides];
}

/** Text of an API section without its prop tables. API 小节中属性表以外的内容 */
export function getApiText(body: string | undefined) {
  if (!body) return undefined;

  const { tables, text } = splitTables(body);
  const extra = tables.filter(table => !isPropTable(table)).map(renderTable);

  return flattenLinks([text, ...extra].filter(Boolean).join('\n\n')) || undefined;
}
