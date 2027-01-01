import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { collectExports, readJsDoc, readModule, readPropDefaults, resolveModule } from '../src/build/modules';
import { readProps, resolveRecordKeys, resolveValues } from '../src/build/types';
import { createProject } from './fixtures/library';

/** Write the files and read `index.ts`. 写入文件并读取 `index.ts` */
function createModule(code: string, files: Record<string, unknown> = {}) {
  return readModule(path.join(createProject({ 'index.ts': code, ...files }), 'index.ts'));
}

const VARIANTS = `export const button = tv({
  defaultVariants: { size: 'md' },
  slots: { root: '', icon: '' },
  variants: { disabled: { true: '' }, size: { sm: '', md: '' } }
});`;

describe('resolveValues', () => {
  function getValues(type: string, declarations = '', files: Record<string, unknown> = {}) {
    const module = createModule(`${declarations}\nexport type Target = ${type};`, files);

    return resolveValues(module, module.declarations.get('Target').typeAnnotation);
  }

  it.each([
    ["'a' | 'b' | undefined", ['a', 'b']],
    ["('a' | 'b') | 'a'", ['a', 'b']],
    ['1 | 2', ['1', '2']],
    ["NonNullable<'a' | undefined>", ['a']],
    ["Exclude<'a' | 'b', 'b'>", ['a']],
    ["Extract<'a' | 'b', 'b' | 'c'>", ['b']]
  ])('lists the values of %s', (type, expected) => {
    expect(getValues(type)).toEqual(expected);
  });

  it.each(['string', 'true', "'a' | string", "Exclude<'a', string>", 'Unknown', 'Shape', 'keyof { a: 1 }'])(
    'does not treat %s as a closed set',
    type => {
      expect(getValues(type, 'interface Shape { a: string }')).toBeUndefined();
    }
  );

  it('follows aliases through imports and re-exports', () => {
    const files = {
      'barrel.ts': "export { Size as Scale } from './size';\nexport * from './tone';",
      'size.ts': "export type Size = 'sm' | 'md';",
      'tone.ts': "export type Tone = 'info';"
    };

    expect(getValues('Scale | Tone', "import type { Scale, Tone } from './barrel';", files)).toEqual([
      'sm',
      'md',
      'info'
    ]);
    expect(getValues("import('./barrel').Scale", '', files)).toEqual(['sm', 'md']);
    expect(getValues("import('./barrel').Gone", '', files)).toBeUndefined();
    expect(getValues("import('./missing').Scale")).toBeUndefined();
  });

  it('reads variants and slots of `tv()`, local or imported', () => {
    const imported = "import { button } from './variants';";
    const files = { 'variants.ts': VARIANTS };

    expect(getValues("VariantProps<typeof button>['size']", VARIANTS)).toEqual(['sm', 'md']);
    expect(getValues("VariantProps<typeof button>['size']", imported, files)).toEqual(['sm', 'md']);
    expect(getValues("Props['size']", `${VARIANTS}\ntype Props = VariantProps<typeof button>;`)).toEqual(['sm', 'md']);
    expect(getValues('keyof typeof button.slots', imported, files)).toEqual(['root', 'icon']);
  });

  it('leaves out boolean variants and types that are not variants', () => {
    expect(getValues("VariantProps<typeof button>['disabled']", VARIANTS)).toBeUndefined();
    expect(getValues("VariantProps<typeof missing>['size']")).toBeUndefined();
    expect(getValues("Props['size']", "interface Props { size: 'sm' }")).toBeUndefined();
    expect(getValues("'a'['length']")).toBeUndefined();
  });
});

describe('resolveRecordKeys', () => {
  it('reads the keys directly or through an alias', () => {
    const module = createModule(`
      type Names = Partial<Record<'root' | 'icon', string>>;
      type Alias = Names;
      type Text = string;
      interface Shape { root: string }
      type Other = Shape;`);

    function getKeys(name: string) {
      return resolveRecordKeys(module, module.declarations.get(name).typeAnnotation);
    }

    expect(getKeys('Names')).toEqual(['root', 'icon']);
    expect(getKeys('Alias')).toEqual(['root', 'icon']);
    expect(getKeys('Text')).toBeUndefined();
    expect(getKeys('Other')).toBeUndefined();
  });
});

describe('readProps', () => {
  function read(code: string, components: string[] = [], files: Record<string, unknown> = {}) {
    const props = readProps(createModule(code, files), 'TargetProps', new Set(components));

    return { ...props!, names: [...(props?.members.keys() ?? [])] };
  }

  it('reads members, and returns nothing for an unknown type', () => {
    const { members } = read(`export interface TargetProps {
      /** Size of the target */
      size?: 'sm' | 'md';
      label: string;
      untyped;
      method(): void;
    }`);

    expect([...members.values()]).toEqual([
      { description: 'Size of the target', name: 'size', optional: true, type: "'sm' | 'md'", values: ['sm', 'md'] },
      { description: undefined, name: 'label', optional: false, type: 'string', values: undefined },
      { description: undefined, name: 'untyped', optional: false, type: 'unknown', values: undefined }
    ]);
    expect(readProps(createModule(''), 'TargetProps', new Set())).toBeUndefined();
  });

  it('keeps props of other components as references and inlines helper types', () => {
    const { inherits, isPartial, names } = read(
      `interface ButtonProps { variant: string }
      interface Helper { helper: string }
      export interface TargetProps extends Omit<ButtonProps, 'size' | 'color'>, Helper { own: string }`,
      ['Button']
    );

    expect(inherits).toEqual([{ except: ['color', 'size'], name: 'Button' }]);
    expect(names).toEqual(['own', 'helper']);
    expect(isPartial).toBe(false);
  });

  it('applies nested Omit to inlined members', () => {
    const { names } = read(`
      interface Base { a: string; b: string; c: string }
      export type TargetProps = Omit<Omit<Base, 'a'>, 'b'>;`);

    expect(names).toEqual(['c']);
  });

  it('takes the named members with Pick, and notes the ones it cannot find', () => {
    const base = 'interface Base { a: string; b: string }';

    expect(read(`${base}\nexport type TargetProps = Pick<Base, 'a'>;`)).toMatchObject({
      isPartial: false,
      names: ['a']
    });
    expect(read(`${base}\nexport type TargetProps = Pick<Base, 'a' | 'gone'>;`)).toMatchObject({
      isPartial: true,
      names: ['a']
    });
    expect(read(`${base}\nexport type TargetProps = Omit<Pick<Base, 'a' | 'b'>, 'a'>;`).names).toEqual(['b']);
  });

  it.each([
    ["ComponentProps<'button'>", 'button'],
    ["React.ComponentPropsWithoutRef<'a'>", 'a'],
    ['ComponentProps<typeof Menu.Item>', 'Menu.Item'],
    ['HTMLAttributes<HTMLDivElement>', 'div'],
    ['React.HTMLAttributes<HTMLElement>', 'HTML element'],
    ["PropsWithChildren<ComponentProps<'nav'>>", 'nav'],
    ["(ComponentProps<'nav'>)", 'nav']
  ])('inherits from the element behind %s', (type, name) => {
    expect(read(`export type TargetProps = ${type};`)).toMatchObject({ inherits: [{ name }], isPartial: false });
  });

  it('lists a source once', () => {
    const { inherits } = read("export type TargetProps = ComponentProps<'a'> & ComponentProps<'a'>;");

    expect(inherits).toEqual([{ name: 'a' }]);
  });

  it('names the package that external props come from', () => {
    const { inherits } = read(`import type { Menu, OtherProps } from 'menu-lib';
      export type TargetProps = Menu.ContentProps & OtherProps;`);

    expect(inherits.map(item => item.name)).toEqual(['Menu.ContentProps from menu-lib', 'OtherProps from menu-lib']);
  });

  it('names a namespace import by its local name', () => {
    const { inherits } = read(`import type * as Menu from 'menu-lib';
      export type TargetProps = Menu.ContentProps;`);

    expect(inherits).toEqual([{ name: 'Menu.ContentProps from menu-lib' }]);
  });

  it('applies Partial and Required only to the members of their argument', () => {
    function getOptional(type: string) {
      const { members } = read(`interface Base { a: string; b?: string }\nexport type TargetProps = ${type};`);

      return Object.fromEntries([...members].map(([key, item]) => [key, item.optional]));
    }

    expect(getOptional('Partial<Base>')).toEqual({ a: true, b: true });
    expect(getOptional('Required<Base>')).toEqual({ a: false, b: false });
    expect(getOptional('Required<Partial<Base>>')).toEqual({ a: false, b: false });
    expect(getOptional('Partial<Base> & { own: string }')).toEqual({ a: true, b: true, own: false });
  });

  it('prefers literal members over the types they refine', () => {
    const { members } = read(`interface Base { size: string }
      export type TargetProps = Base & { size: 'sm' };`);

    expect(members.get('size')?.values).toEqual(['sm']);
  });

  it('applies type arguments and their defaults', () => {
    const { members, names } = read(`
      type WithSize<Extra, Size = 'sm' | 'md'> = Extra & { size: Size };
      export type TargetProps = WithSize<{ extra: string }>;`);

    expect(names.toSorted()).toEqual(['extra', 'size']);
    expect(members.get('size')?.values).toEqual(['sm', 'md']);
  });

  it.each(['Unknown', 'string', 'ComponentProps<T>', "Base['a']"])('is marked as partial for %s', type => {
    expect(read(`interface Base { a: string }\nexport type TargetProps = ${type};`).isPartial).toBe(true);
  });
});

describe('modules', () => {
  it('resolves workspace packages only when they export TypeScript', () => {
    const root = createProject({
      'node_modules/@scope/source/package.json': { exports: { '.': './src/index.ts', './types': './src/types.ts' } },
      'node_modules/built/package.json': { exports: { '.': './dist/index.js' } },
      'node_modules/plain/package.json': {},
      'src/index.ts': ''
    });
    const from = path.join(root, 'src/index.ts');
    const source = path.join(root, 'node_modules/@scope/source');

    expect(resolveModule(from, '@scope/source')).toBe(path.join(source, 'src/index.ts'));
    expect(resolveModule(from, '@scope/source/types')).toBe(path.join(source, 'src/types.ts'));
    expect(resolveModule(from, 'built')).toBeUndefined();
    expect(resolveModule(from, 'plain')).toBeUndefined();
    expect(resolveModule(from, 'not-installed')).toBeUndefined();
  });

  it('collects every kind of export, and survives circular re-exports', () => {
    const { file } = createModule(
      `import { External } from 'external';
      export * from './other';
      export const a = 1, b = 2;
      export function shared() {}
      export interface Shape {}
      export { External };
      export default a;`,
      { 'other.ts': "export * from './index';\nexport const shared = 1;\nexport const other = 1;\nexport default 1;" }
    );
    const entries = collectExports(file);

    expect([...entries.keys()].toSorted()).toEqual(['External', 'Shape', 'a', 'b', 'default', 'other', 'shared']);
    expect(entries.get('Shape')?.isType).toBe(true);
    expect(entries.get('shared')?.file).toBe(file);
    expect(entries.get('other')?.file).toBe(path.join(path.dirname(file), 'other.ts'));
  });

  it('reads `tv()` options wrapped in `as const`', () => {
    const { variants } = createModule('const box = tv({ defaultVariants: { open: true }, variants }) as const;');

    expect(variants.get('box')).toEqual({ defaults: { open: 'true' }, slots: [], variants: {} });
  });

  it('reads only the JSDoc right before a node, without tags', () => {
    const module = createModule(`/** First line
 * continues.
 *
 * @deprecated gone
 */
export type A = 1;
type B = 2;
/* Not JSDoc */
type C = 3;`);

    expect(readJsDoc(module, module.declarations.get('A'))).toBe('First line continues.');
    expect(readJsDoc(module, module.declarations.get('B'))).toBeUndefined();
    expect(readJsDoc(module, module.declarations.get('C'))).toBeUndefined();
  });

  it('reads literal defaults of props only', () => {
    const { file } = createModule(`function A(props) {
      const { count = -1, label: text = 'x', list = [], plain } = props;
      const { ignored = 1 } = other;
    }`);

    expect(readPropDefaults(file)).toEqual({ count: '-1', label: "'x'" });
  });

  it('names the file with a syntax error', () => {
    expect(() => createModule('const = 1;')).toThrow(/index\.ts: /);
  });
});
