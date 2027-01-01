import type { InheritedProps } from '../schema';
import { type ModuleData, type Node, getKeyName, readJsDoc, readModule, resolveModule } from './modules';

export interface MemberData {
  description?: string;
  name: string;
  optional: boolean;
  type: string;
  values?: string[];
}

export interface PropsData {
  description?: string;
  inherits: InheritedProps[];
  /** Some of the type could not be read, so `members` may be incomplete. 有无法读取的部分，`members` 可能不完整 */
  isPartial: boolean;
  members: Map<string, MemberData>;
}

interface Declaration {
  module: ModuleData;
  node: Node;
}

/** A node with the type arguments in scope. 节点及其作用域内的类型实参 */
interface BoundNode extends Declaration {
  scope: Scope;
}

/** Type arguments by parameter name. 按形参名存放的类型实参 */
type Scope = Map<string, BoundNode>;

const EMPTY_SCOPE: Scope = new Map();

const TRANSPARENT_TYPES = new Set(['NonNullable', 'Partial', 'PropsWithChildren', 'Readonly', 'Required']);

const ELEMENT_TYPES = new Set(['ComponentProps', 'ComponentPropsWithRef', 'ComponentPropsWithoutRef']);

function getTypeName(node: Node): string {
  return node.type === 'TSQualifiedName' ? `${getTypeName(node.left)}.${node.right.name}` : getKeyName(node);
}

function getTypeArguments(node: Node): Node[] {
  return node.typeArguments?.params ?? [];
}

/** Find a type by name, following imports inside the workspace. 按名称查找类型，沿 workspace 内的引入追踪 */
export function findDeclaration(module: ModuleData, name: string): Declaration | undefined {
  const node = module.declarations.get(name);

  if (node) return { module, node };

  const binding = module.imports.get(name);
  const file = binding && resolveModule(module.file, binding.specifier);

  if (file) return findExported(readModule(file), binding.imported);

  return undefined;
}

function findExported(module: ModuleData, name: string): Declaration | undefined {
  const direct = findDeclaration(module, name);

  if (direct) return direct;

  for (const node of module.program.body as Node[]) {
    const isStar = node.type === 'ExportAllDeclaration';
    const item = node.specifiers?.find((entry: Node) => node.source && getKeyName(entry.exported) === name);

    if (node.source && (isStar || (node.type === 'ExportNamedDeclaration' && item))) {
      const file = resolveModule(module.file, node.source.value);
      const found = file && findExported(readModule(file), item ? getKeyName(item.local) : name);

      if (found) return found;
    }
  }

  return undefined;
}

function findVariants(module: ModuleData, name: string) {
  const local = module.variants.get(name);

  if (local) return local;

  const binding = module.imports.get(name);
  const file = binding && resolveModule(module.file, binding.specifier);

  return file ? readModule(file).variants.get(binding.imported) : undefined;
}

/** Name in `typeof x` or `typeof x.slots`. `typeof x` 或 `typeof x.slots` 中的名称 */
function getQueryName(node: Node): string | undefined {
  return node?.type === 'TSTypeQuery' ? getTypeName(node.exprName) : undefined;
}

/** Variants behind `VariantProps<typeof x>` or an alias of it. `VariantProps<typeof x>` 或其别名对应的变体 */
function resolveVariantProps(module: ModuleData, node: Node): Record<string, string[]> | undefined {
  if (node?.type !== 'TSTypeReference') return undefined;

  const name = getTypeName(node.typeName);

  if (name === 'VariantProps') {
    const query = getQueryName(getTypeArguments(node)[0]);

    return query ? findVariants(module, query)?.variants : undefined;
  }

  const found = findDeclaration(module, name);

  return found?.node.type === 'TSTypeAliasDeclaration'
    ? resolveVariantProps(found.module, found.node.typeAnnotation)
    : undefined;
}

function resolveReferenceValues(module: ModuleData, node: Node, scope: Scope): string[] | undefined {
  const name = getTypeName(node.typeName);
  const [first, second] = getTypeArguments(node);

  if (name === 'NonNullable') return resolveValues(module, first, scope);

  if (name === 'Exclude' || name === 'Extract') {
    const values = resolveValues(module, first, scope);
    const other = resolveValues(module, second, scope);

    return values && other?.length ? values.filter(item => other.includes(item) === (name === 'Extract')) : undefined;
  }

  const bound = scope.get(name);

  if (bound) return resolveValues(bound.module, bound.node, bound.scope);

  const found = findDeclaration(module, name);

  return found?.node.type === 'TSTypeAliasDeclaration'
    ? resolveValues(found.module, found.node.typeAnnotation)
    : undefined;
}

/** Values of `VariantProps<typeof x>['size']`; a boolean variant has none. 变体类型的取值，布尔变体除外 */
function resolveIndexedValues(module: ModuleData, node: Node): string[] | undefined {
  const values = resolveVariantProps(module, node.objectType)?.[node.indexType.literal?.value];

  return values?.some(item => item === 'true' || item === 'false') ? undefined : values;
}

/** Values of `import('x').Size`. 解析 `import('x').Size` 的取值 */
function resolveImportValues(module: ModuleData, node: Node): string[] | undefined {
  const file = resolveModule(module.file, node.source.value);
  const found = file && node.qualifier && findExported(readModule(file), getTypeName(node.qualifier));

  return found ? resolveValues(found.module, found.node.typeAnnotation) : undefined;
}

/**
 * Values of a closed set of string or number literals, or `undefined` for any other type.
 *
 * 有限字面量集合的全部取值，其他类型返回 `undefined`。
 */
export function resolveValues(module: ModuleData, node: Node, scope = EMPTY_SCOPE): string[] | undefined {
  switch (node?.type) {
    case 'TSLiteralType':
      return ['number', 'string'].includes(typeof node.literal.value) ? [String(node.literal.value)] : undefined;

    case 'TSUnionType': {
      const lists = node.types
        .filter((item: Node) => item.type !== 'TSUndefinedKeyword')
        .map((item: Node) => resolveValues(module, item, scope));

      return lists.every(Boolean) ? [...new Set<string>(lists.flat())] : undefined;
    }

    case 'TSParenthesizedType':
      return resolveValues(module, node.typeAnnotation, scope);

    case 'TSTypeOperator': {
      const query = node.operator === 'keyof' ? getQueryName(node.typeAnnotation) : undefined;
      const [variable = '', field] = query?.split('.') ?? [];

      return field === 'slots' ? findVariants(module, variable)?.slots : undefined;
    }

    case 'TSIndexedAccessType':
      return resolveIndexedValues(module, node);

    case 'TSImportType':
      return resolveImportValues(module, node);

    case 'TSTypeReference':
      return resolveReferenceValues(module, node, scope);

    default:
      return undefined;
  }
}

/**
 * Keys of `Partial<Record<Slots, ClassValue>>`, directly or through an alias. 直接或经别名写出的 `Partial<Record<Slots,
 * ClassValue>>` 的键
 */
export function resolveRecordKeys(module: ModuleData, node: Node): string[] | undefined {
  if (node?.type !== 'TSTypeReference') return undefined;

  const name = getTypeName(node.typeName);
  const [first] = getTypeArguments(node);

  if (name === 'Partial') return resolveRecordKeys(module, first);
  if (name === 'Record') return resolveValues(module, first);

  const found = findDeclaration(module, name);

  return found?.node.type === 'TSTypeAliasDeclaration'
    ? resolveRecordKeys(found.module, found.node.typeAnnotation)
    : undefined;
}

function getTypeText(module: ModuleData, node: Node) {
  return module.code
    .slice(node.start, node.end)
    .replace(/\s+/g, ' ')
    .replace(/import\([^)]*\)\./g, '');
}

/** Bind the type arguments of a reference to the parameters of its declaration. 把引用处的类型实参绑定到声明的形参 */
function createScope(declaration: Declaration, reference: BoundNode): Scope {
  const args = getTypeArguments(reference.node);
  const scope: Scope = new Map();

  for (const [index, item] of ((declaration.node.typeParameters?.params ?? []) as Node[]).entries()) {
    const key = getKeyName(item.name);

    if (args[index]) scope.set(key, { ...reference, node: args[index] });
    else if (item.default) scope.set(key, { module: declaration.module, node: item.default, scope: EMPTY_SCOPE });
  }

  return scope;
}

/**
 * Split a props type into its own members and the components or elements it inherits from. Props of other exported
 * components stay as references; internal helper types are inlined.
 *
 * 把 Props 类型拆成自身成员和继承来源。其他已导出组件的 Props 保留为引用，内部辅助类型则展开。
 */
export function readProps(module: ModuleData, name: string, componentNames: Set<string>): PropsData | undefined {
  const root = findDeclaration(module, name);

  if (!root) return undefined;

  const members = new Map<string, MemberData>();
  const inherits: InheritedProps[] = [];
  let isPartial = false;

  function addMember(target: BoundNode, except: Set<string>) {
    const { module: current, node, scope } = target;
    const key = getKeyName(node.key);

    if (node.type !== 'TSPropertySignature' || except.has(key) || members.has(key)) return;

    const annotation = node.typeAnnotation?.typeAnnotation;

    members.set(key, {
      description: readJsDoc(current, node),
      name: key,
      optional: Boolean(node.optional),
      type: annotation ? getTypeText(current, annotation) : 'unknown',
      values: resolveValues(current, annotation, scope)
    });
  }

  function addInherited(value: string, except: Set<string>) {
    if (inherits.some(item => item.name === value)) return;

    inherits.push({ name: value, ...(except.size > 0 && { except: [...except].toSorted() }) });
  }

  function addPicked(target: BoundNode, except: Set<string>) {
    const { module: current, node, scope } = target;
    const [source, keys] = getTypeArguments(node);
    const sourceName = source?.type === 'TSTypeReference' ? getTypeName(source.typeName) : '';
    const picked = readProps(current, sourceName, new Set());

    for (const key of resolveValues(current, keys, scope) ?? []) {
      const member = picked?.members.get(key);

      if (!member) isPartial = true;
      else if (!except.has(key) && !members.has(key)) members.set(key, member);
    }
  }

  /** Handle built-in and React helper types; returns false for other names. 处理内置与 React 工具类型，其他名称返回 false */
  function visitHelper(target: BoundNode, reference: string, except: Set<string>) {
    const { module: current, node, scope } = target;
    const args = getTypeArguments(node);

    if (reference === 'Omit') {
      const omitted = resolveValues(current, args[1], scope) ?? [];

      visit({ ...target, node: args[0] }, new Set([...except, ...omitted]));
      return true;
    }

    if (reference === 'Pick') {
      addPicked(target, except);
      return true;
    }

    if (TRANSPARENT_TYPES.has(reference)) {
      const existing = new Set(members.keys());

      visit({ ...target, node: args[0] }, except);

      // Only the members added from the argument are affected.
      // 只影响由该实参加入的成员
      if (reference === 'Partial' || reference === 'Required') {
        for (const [key, member] of members) {
          if (!existing.has(key)) members.set(key, { ...member, optional: reference === 'Partial' });
        }
      }

      return true;
    }

    if (ELEMENT_TYPES.has(reference)) {
      const element = resolveValues(current, args[0], scope)?.[0] ?? getQueryName(args[0]);

      if (element) addInherited(element, except);
      else isPartial = true;

      return true;
    }

    const element = /^HTML(\w*)Element$/.exec(args[0]?.typeName ? getTypeName(args[0].typeName) : '');

    if (element && reference.endsWith('Attributes')) {
      addInherited(element[1] ? element[1].toLowerCase() : 'HTML element', except);
      return true;
    }

    return false;
  }

  function visitReference(target: BoundNode, except: Set<string>) {
    const { module: current, node, scope } = target;
    const reference = getTypeName(node.typeName ?? node.expression).replace(/^React\./, '');
    const bound = scope.get(reference);

    if (bound) {
      visit(bound, except);
      return;
    }

    if (visitHelper(target, reference, except)) return;

    const component = reference.replace(/Props$/, '');

    if (reference !== name && reference.endsWith('Props') && componentNames.has(component)) {
      addInherited(component, except);
      return;
    }

    const found = findDeclaration(current, reference);

    if (found) {
      visitDeclaration({ ...found, scope: createScope(found, target) }, except);
      return;
    }

    // `Menu.ContentProps` is imported as `Menu`.
    // `Menu.ContentProps` 引入时的名称是 `Menu`
    const [namespace = '', ...path] = reference.split('.');
    const binding = current.imports.get(namespace);

    if (binding) {
      const imported = binding.imported === '*' ? namespace : binding.imported;

      addInherited(`${[imported, ...path].join('.')} from ${binding.specifier}`, except);
    } else isPartial = true;
  }

  function visit(target: BoundNode, except: Set<string>) {
    const { node } = target;

    switch (node?.type) {
      case 'TSIntersectionType':
      case 'TSUnionType':
        // Literal members first, so they win over the types they refine.
        // 先处理字面量成员，使其优先于被细化的类型
        for (const item of node.types.filter((entry: Node) => entry.type === 'TSTypeLiteral')) {
          visit({ ...target, node: item }, except);
        }

        for (const item of node.types.filter((entry: Node) => entry.type !== 'TSTypeLiteral')) {
          visit({ ...target, node: item }, except);
        }
        break;

      case 'TSParenthesizedType':
        visit({ ...target, node: node.typeAnnotation }, except);
        break;

      case 'TSTypeLiteral':
        for (const item of node.members) addMember({ ...target, node: item }, except);
        break;

      case 'TSClassImplements':
      case 'TSInterfaceHeritage':
      case 'TSTypeReference':
        visitReference(target, except);
        break;

      default:
        isPartial = true;
    }
  }

  function visitDeclaration(target: BoundNode, except: Set<string>) {
    const { node } = target;

    if (node.type === 'TSTypeAliasDeclaration') {
      visit({ ...target, node: node.typeAnnotation }, except);
      return;
    }

    for (const item of node.body.body) addMember({ ...target, node: item }, except);
    for (const item of node.extends ?? []) visit({ ...target, node: item }, except);
  }

  visitDeclaration({ ...root, scope: EMPTY_SCOPE }, new Set());

  return { description: readJsDoc(root.module, root.node), inherits, isPartial, members };
}
