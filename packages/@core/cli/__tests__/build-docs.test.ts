import { describe, expect, it } from 'vitest';

import { getFirstSentence, readList, readRelated, renderTable, splitTables } from '../src/build/markdown';
import { parseMdx } from '../src/build/mdx';

describe('parseMdx', () => {
  it('reads the frontmatter, with or without quotes', () => {
    expect(parseMdx('---\ntitle: "Button"\ndescription: 按钮\n---\nText')).toEqual({
      content: 'Text',
      description: '按钮',
      title: 'Button'
    });
    expect(parseMdx('Text')).toEqual({ content: 'Text', description: undefined, title: undefined });
  });

  it('expands prop tables, and escapes pipes', () => {
    const { content } = parseMdx(`<PropsTable
  data={[
    { name: 'size', type: "'sm' | 'md'", default: 'md', description: \`尺寸\` },
    { name: 'open', required: true }
  ]}
/>`);

    expect(content).toContain("| `size` | `'sm' \\| 'md'` | `md` | 尺寸 |");
    expect(content).toContain('| `open` | - | - | 必填， |');
  });

  it('expands type tables and union types', () => {
    const { content } =
      parseMdx(`<TypeTable data={[{ name: 'Item', description: '选项', fields: [{ name: 'value' }] }, { name: 'Empty' }]} />

<UnionType name="Size" type="'sm'" description="尺寸" />
<UnionType name="Bare" />`);

    expect(content).toContain('**`Item`**：选项\n\n| 字段 | 类型 | 默认值 | 说明 |');
    expect(content).toContain('| `value` | - | - |');
    expect(content).toContain('**`Empty`**：');
    expect(content).toContain("**`Size`**：尺寸\n\n`'sm'`");
    expect(content).toContain('**`Bare`**：\n\n-');
  });

  it('turns demos and cards into text, and drops other tags and wrappers', () => {
    const { content } = parseMdx(`import { x } from 'x';

<Cards>
<Card title="指南" />
</Cards>
<Demo src="button/ButtonBasic" showCode />
<Unknown />
End`);

    expect(content).toContain('- 指南：');
    expect(content).toContain('示例：`ButtonBasic`');
    expect(content).toContain('End');
    expect(content).not.toMatch(/<|import/);
  });

  it('leaves code blocks alone', () => {
    const code = "```tsx\nimport { Button } from 'x';\n<Button />\n```";

    expect(parseMdx(code).content).toBe(code);
  });

  it('finds the end of a tag past strings and escapes', () => {
    expect(parseMdx(String.raw`<Card title={'a \' /> b'} description="c /> d" />`).content).toBe("- a ' /> b：c /> d");
  });

  it('fails on tags it cannot read', () => {
    expect(() => parseMdx('<Card title="x"')).toThrow(/Unclosed tag/);
    expect(() => parseMdx('<Card title={} />')).toThrow(/<Card title=/);
  });
});

describe('markdown', () => {
  it('round-trips tables and keeps the text around them', () => {
    const table = "| A | B |\n| --- | --- |\n| `'x' \\| 'y'` | 1 |";
    const { tables, text } = splitTables(`Before\n\n${table}\n\nAfter\n\n| not a table`);

    expect(tables).toEqual([{ headers: ['A', 'B'], rows: [["`'x' | 'y'`", '1']] }]);
    expect(text).toBe('Before\n\nAfter\n\n| not a table');
    expect(renderTable(tables[0]!)).toBe(table);
  });

  it('joins wrapped list items and ignores text before the list', () => {
    expect(readList('  Intro\n- See [`Menu`](../menu).\n  More.\n* Second')).toEqual([
      'See `Menu`.\n  More.',
      'Second'
    ]);
  });

  it('reads the first sentence, in both languages', () => {
    expect(getFirstSentence('Opens a [`Menu`](../menu). More text.')).toBe('Opens a `Menu`.');
    expect(getFirstSentence('打开菜单。更多说明。')).toBe('打开菜单。');
    expect(getFirstSentence('')).toBe('');
  });

  it('keeps links that give advice, and skips the others', () => {
    expect(readRelated('基于 [`Menu`](../menu) 封装。需要选择时，请使用 [`Select`](../select)；其他说明。')).toEqual([
      { names: ['select'], text: '需要选择时，请使用 `Select`。' }
    ]);
    expect(readRelated('For a list, use [`Menu`](../menu) or [`Select`](../select).')).toMatchObject([
      { names: ['menu', 'select'] }
    ]);
  });
});
