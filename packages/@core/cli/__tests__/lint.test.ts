import { describe, expect, it } from 'vitest';

import { lintCode, lintFiles } from '../src/commands/lint';
import { createProject, libraryData } from './fixtures/library';

const context = { cwd: '', data: libraryData, locale: 'en' } as const;

function lint(code: string) {
  return lintCode(context, code, 'demo.tsx').map(item => `${item.line} ${item.rule}`);
}

describe('lintCode', () => {
  it('reports values that do not exist, including inherited props and conditions', () => {
    const code = `import { Button as Btn, ButtonIcon } from '@skyroc/web-ui';
const a = <Btn variant="pill" />;
const b = <ButtonIcon variant={open ? 'solid' : 'nope'} />;
const c = <Btn variant={value} />;`;

    expect(lint(code)).toEqual(['2 invalid-prop-value', '3 invalid-prop-value']);
  });

  it('reports unknown imports and points to the right entry', () => {
    const [problem] = lintCode(context, "import { DialogRoot } from '@skyroc/web-ui';", 'demo.tsx');

    expect(problem?.message).toContain('Import it from "@skyroc/web-ui/primitives"');
    expect(lint("import '@skyroc/web-ui/style.css';")).toEqual([]);
    expect(lint("import { type ThemeSize, cn } from '@skyroc/web-ui';")).toEqual([]);
  });

  it('checks copied source imported through an alias', () => {
    const code = `import { Button } from '~/components/button';\nconst a = <Button variant="pill" />;`;

    expect(lint(code)).toEqual(['2 invalid-prop-value']);
  });

  it('reports slots ignored by asChild and deprecated props', () => {
    const code = `import { Button } from '@skyroc/web-ui';
const a = <Button asChild leading={<i />}><a href="/">x</a></Button>;
const b = <Button asChild={false} leading={<i />} icon={<i />} />;`;

    expect(lint(code)).toEqual(['2 as-child-slots', '3 deprecated-prop']);
  });

  it('ignores components of other libraries and reports syntax errors', () => {
    expect(lint(`import { Button } from 'antd';\nconst a = <Button variant="pill" />;`)).toEqual([]);
    expect(lint('const = 1;')).toEqual(['1 syntax']);
  });
});

describe('lintFiles', () => {
  it('scans the project by default, and accepts files with special characters', () => {
    const code = `import { Button } from '@skyroc/web-ui';\nconst a = <Button variant="pill" />;`;
    const cwd = createProject({ 'app/[id]/page.tsx': code, 'node_modules/x/a.tsx': code });

    expect(lintFiles({ ...context, cwd }, [])).toMatchObject({ files: 1, problems: [{ line: 2 }] });
    expect(lintFiles({ ...context, cwd }, ['app/[id]/page.tsx']).files).toBe(1);
    expect(lintFiles({ ...context, cwd }, ['app/[id]']).files).toBe(1);
    expect(() => lintFiles({ ...context, cwd }, ['missing.tsx'])).toThrow(/does not exist/);
  });
});
