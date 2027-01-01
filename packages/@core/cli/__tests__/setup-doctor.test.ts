import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { runDoctor } from '../src/commands/doctor';
import { setupClient } from '../src/commands/setup';
import { LIBRARIES } from '../src/libraries';
import { createProject } from './fixtures/library';

describe('setupClient', () => {
  it('keeps existing servers and changes nothing the second time', () => {
    const cwd = createProject({ '.mcp.json': { mcpServers: { other: { command: 'x' } }, note: 1 } });

    expect(setupClient(cwd, 'claude').status).toBe('updated');

    const config = JSON.parse(fs.readFileSync(path.join(cwd, '.mcp.json'), 'utf-8'));

    expect(config.note).toBe(1);
    expect(Object.keys(config.mcpServers)).toEqual(['other', 'skyroc']);
    expect(setupClient(cwd, 'claude').status).toBe('unchanged');
  });

  it('does not write in a dry run or when the file has comments', () => {
    const jsonc = '{ // comment\n "servers": {} }';
    const cwd = createProject({ '.vscode/mcp.json': jsonc });

    expect(setupClient(cwd, 'cursor', true).status).toBe('created');
    expect(fs.existsSync(path.join(cwd, '.cursor'))).toBe(false);
    expect(() => setupClient(cwd, 'vscode')).toThrow(/left unchanged/);
    expect(fs.readFileSync(path.join(cwd, '.vscode/mcp.json'), 'utf-8')).toBe(jsonc);
  });

  it('appends to the Codex config', () => {
    const cwd = createProject({ '.codex/config.toml': 'model = "x"\n' });
    const { content } = setupClient(cwd, 'codex');

    expect(content).toMatch(/^model = "x"\n\n\[mcp_servers\.skyroc\]\ncommand = "npx"/);
    expect(setupClient(cwd, 'codex').status).toBe('unchanged');
  });

  it('rejects unknown clients and configs with an unexpected structure', () => {
    const cwd = createProject({ '.cursor/mcp.json': { mcpServers: [] }, '.mcp.json': [] });

    expect(() => setupClient(cwd, 'vim')).toThrow(/Unknown client "vim"/);
    expect(() => setupClient(cwd, 'claude')).toThrow(/unexpected structure/);
    expect(() => setupClient(cwd, 'cursor')).toThrow(/unexpected structure/);
    expect(fs.readFileSync(path.join(cwd, '.mcp.json'), 'utf-8')).toBe('[]');
    expect(() => setupClient(createProject({ '.mcp.json': 'null' }), 'claude')).toThrow(/unexpected structure/);
  });
});

describe('runDoctor', () => {
  it('reports wrong versions and missing CSS', () => {
    const cwd = createProject({
      'node_modules/react/package.json': { version: '18.3.1' },
      'node_modules/tailwindcss/package.json': { version: '4.1.0' },
      'package.json': {},
      'src/app.css': "@import 'tailwindcss';\n/* @plugin '@skyroc/tailwind-plugin'; */"
    });
    const checks = runDoctor(cwd, LIBRARIES[0]!, 'package');

    function isOk(text: string) {
      return checks.find(item => item.message.includes(text))?.ok;
    }

    expect(isOk('react 18.3.1')).toBe(false);
    expect(isOk('tailwindcss 4.1.0')).toBe(true);
    expect(isOk("@import 'tailwindcss'")).toBe(true);
    expect(isOk("@plugin '@skyroc/tailwind-plugin'")).toBe(false);
  });
});
