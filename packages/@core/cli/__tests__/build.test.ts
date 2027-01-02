import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { type BuildResult, buildLibrary, createLibraryData } from '../src/build';
import type { ApiData, ComponentData } from '../src/schema';
import config from './build-fixtures/library/ai.config';

const FIXTURE = path.join(import.meta.dirname, 'build-fixtures/library');

const temporary: string[] = [];

/** Copy the fixture, so a test can break it. 复制一份 fixture，供测试改坏 */
function copyFixture() {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'skyroc-build-')));

  fs.cpSync(FIXTURE, root, { recursive: true });
  temporary.push(root);

  return root;
}

function editFile(target: string, from: string, to: string) {
  fs.writeFileSync(target, fs.readFileSync(target, 'utf-8').replace(from, to));
}

afterEach(() => {
  for (const root of temporary.splice(0)) fs.rmSync(root, { force: true, recursive: true });

  vi.restoreAllMocks();
});

describe('createLibraryData', () => {
  let result: BuildResult;

  beforeAll(async () => {
    result = await createLibraryData(FIXTURE, config);
  });

  function getComponent(name: string) {
    return result.data.components.find(item => item.name === name) as ComponentData;
  }

  function getApi(component: string, name: string) {
    return getComponent(component).api.find(item => item.name === name) as ApiData;
  }

  it('reads the library info and tokens', () => {
    expect(result.data.library).toMatchObject({ name: 'fixture', package: 'fixture-ui', version: '1.2.3' });
    expect(result.data.tokens).toHaveLength(1);
  });

  it('merges both READMEs and keeps structured sections out of docs', () => {
    const { description, docs, pitfalls, title } = getComponent('button');

    expect(title).toEqual({ en: 'Button', zh: '按钮' });
    expect(description).toEqual({ en: 'Triggers an action.', zh: '用于触发操作。' });
    expect(pitfalls).toEqual([
      { en: 'First note,\n  wrapped.', zh: '第一条。' },
      { en: 'Second note.', zh: '第二条。' }
    ]);
    expect(docs.en).toContain('## Not a heading');
    expect(docs.en).toContain('### ButtonItem');
    expect(docs.en).not.toMatch(/## Notes|简体中文|\]\(\.\.\//);
  });

  it('keeps only links that recommend another component', () => {
    expect(getComponent('button').related).toEqual([
      { name: 'toggle', when: { en: 'For a pressed state, use `Toggle`.', zh: '需要按下状态时，请使用 `Toggle`。' } }
    ]);
  });

  it('resolves values, defaults, inheritance and slots from the source', () => {
    const button = getApi('button', 'Button');

    expect(button.configKey).toBe('button');
    expect(button.inherits).toEqual([{ except: ['className'], name: 'button' }]);
    expect(button.slots).toEqual([{ description: { en: 'Button' }, name: 'root' }]);
    expect(button.props.find(item => item.name === 'shape')).toMatchObject({ values: ['auto', 'circle'] });
    expect(button.props.find(item => item.name === 'secret')).toMatchObject({ type: 'boolean' });
  });

  it('reads a required prop from the default column', () => {
    const label = getApi('button', 'Button').props.find(item => item.name === 'label');

    expect(label).toMatchObject({ required: true });
    expect(label).not.toHaveProperty('default');
  });

  it('completes inherited props that only change the default', () => {
    const icon = getApi('button', 'ButtonIcon');

    expect(icon.inherits).toEqual([{ name: 'Button' }]);
    expect(icon.props.find(item => item.name === 'icon')?.required).toBe(true);
    expect(icon.props.find(item => item.name === 'shape')).toMatchObject({
      default: "'circle'",
      description: { en: 'Shape', zh: '形状' },
      values: ['auto', 'circle']
    });
  });

  it('uses the first entry that exports a name as the package path', () => {
    const paths = Object.fromEntries(getComponent('button').exports.map(item => [item.name, item.from]));

    expect(paths.Button).toEqual({ package: 'fixture-ui', source: 'components/button' });
    expect(paths.ButtonIcon?.package).toBe('fixture-ui/primitives');
  });

  it('includes names that only the preset exports', () => {
    expect(getComponent('toggle').exports.find(item => item.name === 'Switch')).toEqual({
      from: { package: 'fixture-ui' },
      kind: 'component',
      name: 'Switch'
    });
    expect(getApi('toggle', 'Switch')).toMatchObject({ configKey: 'toggle', inherits: [{ name: 'Toggle' }] });
  });

  it('lists package exports that belong to no component', () => {
    expect(result.data.exports).toEqual([{ from: { package: 'fixture-ui' }, kind: 'function', name: 'cn' }]);
  });

  it('falls back to the docs page, with tables and demos expanded', () => {
    const toggle = getComponent('toggle');

    expect(toggle).toMatchObject({
      category: 'general',
      description: { zh: '切换按钮' },
      docsPath: '/components/toggle'
    });
    expect(toggle.docs.zh).toContain('- 指南：说明');
    expect(toggle.docs.zh).not.toMatch(/<\/?[A-Z]|import /);
    expect(toggle.api[0]?.props[0]).toMatchObject({ name: 'pressed', required: true });
    expect(toggle.examples).toHaveLength(1);
    expect(toggle.examples[0]).toMatchObject({ name: 'ToggleBasic', title: { zh: '基础用法' } });
    expect(toggle.examples[0]?.code).toContain('export const helper = 1;');
  });

  it('warns where the docs and the source disagree', () => {
    const text = result.warnings.join('\n');

    expect(text).toContain('README.md Button `shape`: documented as auto | circle | square, source has auto | circle');
    expect(text).toContain("README.md Button `shape`: default documented as 'circle', source has 'auto'");
    expect(text).toContain('README.md Button `loading`: documented as required, optional in the types');
    expect(text).toContain('Button `shape`: JSDoc mentions pill');
    expect(text).toContain('Button: in the types but not in the docs: classNames, secret');
    expect(text).toContain('classNames slots documented as root, source has root, icon');
    expect(text).toContain('MISSING.md does not exist');
    expect(text).not.toContain('README_zh.md Button');
  });

  it('fails when the number of notes differs', async () => {
    const root = copyFixture();

    editFile(path.join(root, 'src/components/button/README_zh.md'), '- 第二条。', '');

    await expect(createLibraryData(root, config)).rejects.toThrow('2 notes in README.md, 1 in README_zh.md');
  });

  it('fails when a related component does not exist', async () => {
    const root = copyFixture();

    editFile(path.join(root, 'src/components/button/README.md'), 'use [`Toggle`](../toggle)', 'use [`Gone`](../gone)');

    await expect(createLibraryData(root, config)).rejects.toThrow('related component "gone" does not exist');
  });

  it('warns about props missing from the types or from one language', async () => {
    const root = copyFixture();
    const readme = path.join(root, 'src/components/button/README.md');

    editFile(readme, '| `loading` | `boolean`', '| `onlyEnglish` | `string` | - | Extra |\n| `loading` | `boolean`');
    // Without inherited props, every documented prop must be in the types.
    // 没有继承属性时，文档中的属性都必须出现在类型里
    editFile(path.join(root, 'src/components/button/types.ts'), "extends Styled<ComponentProps<'button'>> ", '');

    const { warnings } = await createLibraryData(root, config);
    const text = warnings.join('\n');

    expect(text).toContain('README.md Button `onlyEnglish`: documented, but not found in the types');
    expect(text).toMatch(/Button: props documented in one language only: .*onlyEnglish/);
  });
});

describe('buildLibrary', () => {
  it('writes the data file and prints the warnings', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const output = await buildLibrary(FIXTURE);

    try {
      expect(output).toBe(path.join(FIXTURE, 'dist/ai/components.json'));
      expect(JSON.parse(fs.readFileSync(output, 'utf-8')).components).toHaveLength(2);
      expect(warn).toHaveBeenCalled();
    } finally {
      fs.rmSync(path.join(FIXTURE, 'dist'), { force: true, recursive: true });
    }
  });
});
