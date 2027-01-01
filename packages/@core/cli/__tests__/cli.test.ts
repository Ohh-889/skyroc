import fs from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createPackageProject, createProject, createSourceProject, libraryData } from './fixtures/library';

const originalArgv = process.argv;
const originalExitCode = process.exitCode;

/** Run the CLI in this process; it starts when the module loads. 在当前进程中运行 CLI，模块加载时即开始执行 */
async function run(...args: string[]) {
  const output = { stderr: '', stdout: '' };

  vi.spyOn(process.stdout, 'write').mockImplementation(chunk => {
    output.stdout += String(chunk);
    return true;
  });
  vi.spyOn(process.stderr, 'write').mockImplementation(chunk => {
    output.stderr += String(chunk);
    return true;
  });
  // Help and version are printed with `console`.
  // 帮助和版本信息通过 `console` 输出
  vi.spyOn(console, 'log').mockImplementation((...values: unknown[]) => {
    output.stdout += `${values.join(' ')}\n`;
  });
  vi.spyOn(console, 'info').mockImplementation((...values: unknown[]) => {
    output.stdout += `${values.join(' ')}\n`;
  });

  process.argv = ['node', 'skyroc', ...args];
  process.exitCode = undefined;
  vi.resetModules();

  try {
    await import('../src/cli');

    return { ...output, exitCode: process.exitCode ?? 0 };
  } finally {
    vi.restoreAllMocks();
  }
}

let cwd: string;

beforeEach(() => {
  cwd = createPackageProject();
});

afterEach(() => {
  process.argv = originalArgv;
  process.exitCode = originalExitCode;
  vi.unstubAllGlobals();
});

describe('query commands', () => {
  it.each([
    [['list', '--category', 'overlay'], '- `dialog`'],
    [['search', 'confirm', 'deletion'], '- `alert-dialog`'],
    [['info', 'button'], '## Pitfalls'],
    [['info', 'button', '--examples'], '<Button loading />'],
    [['demo', 'button', 'loading'], '### ButtonLoading'],
    [['styling', 'button'], '# Button: styling'],
    [['tokens', 'color'], '`background`'],
    [['design', 'layout'], 'Use a grid.'],
    [['guide'], '- `design`'],
    [['guide', 'design', 'color'], '## Color'],
    [['install'], '@skyroc/web-ui @skyroc/tailwind-plugin']
  ])('runs %j', async (args, expected) => {
    const result = await run(...args, '--cwd', cwd);

    expect(result).toMatchObject({ exitCode: 0, stderr: '' });
    expect(result.stdout).toContain(expected);
  });

  it('prints JSON and Chinese text', async () => {
    const json = await run('tokens', 'radius', '--format', 'json', '--cwd', cwd);
    const chinese = await run('info', 'button', '--lang', 'zh', '--cwd', cwd);

    expect(JSON.parse(json.stdout)).toEqual({
      data: [{ group: 'radius', name: 'md', value: '6px' }],
      install: 'package',
      library: 'web-ui',
      version: '1.2.0'
    });
    expect(chinese.stdout).toContain('# 按钮');
  });

  it('tells the reader when the data is from the network', async () => {
    vi.stubGlobal('fetch', async () => Response.json(libraryData));

    const project = createSourceProject();
    const markdown = await run('list', '--cwd', project);
    const json = await run('list', '--format', 'json', '--cwd', project);

    expect(markdown.stdout).toMatch(/^> Online data for @skyroc\/web-ui@1\.2\.0/);
    expect(JSON.parse(json.stdout).notice).toContain('Online data');
  });
});

describe('errors', () => {
  it('exits with 2 and suggests a fix', async () => {
    const component = await run('info', 'buttn', '--cwd', cwd);
    const command = await run('serch', 'x');
    const option = await run('list', '--lang', 'fr', '--cwd', cwd);

    expect(component).toMatchObject({ exitCode: 2, stdout: '' });
    expect(component.stderr).toContain('Did you mean "button"');
    expect(command).toMatchObject({ exitCode: 2, stderr: 'Error: Unknown command "serch".\nDid you mean "search"?\n' });
    expect(option).toMatchObject({ exitCode: 2 });
    expect(option.stderr).toContain('Use one of: en, zh.');
  });

  it('reports a missing argument without a stack trace', async () => {
    const result = await run('info');

    expect(result.exitCode).toBe(2);
    expect(result.stderr).toMatch(/^Error: missing required args/);
    expect(result.stderr).not.toContain('    at ');
  });

  it('prints errors as JSON when asked to', async () => {
    const result = await run('info', 'buttn', '--format', 'json', '--cwd', cwd);

    expect(JSON.parse(result.stderr).error.message).toContain('Unknown component "buttn"');
  });
});

describe('help', () => {
  it('shows help without a command, and the version', async () => {
    const help = await run();
    const version = await run('--version');

    expect(help).toMatchObject({ exitCode: 0 });
    expect(help.stdout).toContain('search <...query>');
    expect(version).toMatchObject({ exitCode: 0 });
    expect(version.stdout).toMatch(/skyroc\/\d+\.\d+\.\d+/);
  });
});

describe('project commands', () => {
  it('lint exits with 1 only when it finds problems', async () => {
    const code = "import { Button } from '@skyroc/web-ui';\nconst a = <Button variant=";
    const project = createPackageProject({ 'bad.tsx': `${code}"pill" />;`, 'good.tsx': `${code}"solid" />;` });
    const bad = await run('lint', 'bad.tsx', '--format', 'json', '--cwd', project);

    expect(bad.exitCode).toBe(1);
    expect(JSON.parse(bad.stdout).problems).toMatchObject([{ line: 2, rule: 'invalid-prop-value' }]);
    expect(await run('lint', 'bad.tsx', '--cwd', project)).toMatchObject({
      exitCode: 1,
      stdout: expect.stringContaining('bad.tsx')
    });
    expect(await run('lint', 'good.tsx', '--cwd', project)).toMatchObject({ exitCode: 0 });
  });

  it('doctor exits with 1 until the project is set up', async () => {
    const ready = createPackageProject({
      'app.css': "@import 'tailwindcss';\n@import '@skyroc/web-ui/tailwind.css';\n@plugin '@skyroc/tailwind-plugin';",
      'node_modules/@skyroc/tailwind-plugin/package.json': { version: '1.0.0' },
      'node_modules/react-dom/package.json': { version: '19.0.0' },
      'node_modules/react/package.json': { version: '19.0.0' },
      'node_modules/tailwindcss/package.json': { version: '4.1.0' }
    });
    const missing = await run('doctor', '--cwd', cwd);
    const json = await run('doctor', '--format', 'json', '--cwd', ready);

    expect(missing.exitCode).toBe(1);
    expect(missing.stdout).toContain('Install @skyroc/tailwind-plugin@1.');
    expect(json.exitCode).toBe(0);
    expect(JSON.parse(json.stdout)).toMatchObject({ install: 'package', library: 'web-ui' });
  });

  it('setup previews, writes, and then changes nothing', async () => {
    const project = createProject({ 'package.json': {} });
    const file = path.join(project, '.mcp.json');
    const args = ['setup', '--client', 'claude', '--cwd', project];

    expect((await run(...args, '--dry-run')).stdout).toContain('would be created');
    expect(fs.existsSync(file)).toBe(false);
    expect((await run(...args)).stdout).toContain('created.');
    expect(fs.existsSync(file)).toBe(true);
    expect((await run(...args)).stdout).toContain('nothing changed');
    expect(JSON.parse((await run(...args, '--format', 'json')).stdout)).toMatchObject({
      dryRun: false,
      status: 'unchanged'
    });
    expect(await run('setup', '--cwd', project)).toMatchObject({
      exitCode: 2,
      stderr: expect.stringContaining('--client is required')
    });
  });
});
