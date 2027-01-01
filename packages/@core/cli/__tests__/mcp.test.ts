import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';

import { createServer } from '../src/mcp/server';
import { createPackageProject } from './fixtures/library';

async function connect() {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '0.0.0' });

  await createServer({ cwd: createPackageProject(), locale: 'en' }).connect(serverTransport);
  await client.connect(clientTransport);

  return client;
}

describe('MCP server', () => {
  it('answers with the same reference as the CLI', async () => {
    const client = await connect();
    const result = await client.callTool({ arguments: { name: 'Button' }, name: 'get_component' });

    expect(client.getInstructions()).toContain('get_component');
    expect(JSON.stringify(result.content)).toContain('web-ui@1.2.0 (package)');
    expect(JSON.stringify(result.content)).toContain('## Pitfalls');
  });

  it('returns errors the model can act on', async () => {
    const client = await connect();
    const result = await client.callTool({ arguments: { name: 'buttn' }, name: 'get_component' });

    expect(result.isError).toBe(true);
    expect(JSON.stringify(result.content)).toContain('Did you mean');
  });

  it('serves resources and prompts', async () => {
    const client = await connect();
    const { resources } = await client.listResources();
    const guide = await client.readResource({ uri: 'skyroc://web-ui/guides/design' });
    const { prompts } = await client.listPrompts();

    expect(resources.map(item => item.uri)).toContain('skyroc://web-ui/components/button');
    expect(JSON.stringify(guide.contents)).toContain('## Color');
    expect(prompts.map(item => item.name)).toEqual(['build-page', 'review-ui', 'migrate-from-shadcn']);
  });

  it('reads one section of the design guide', async () => {
    const client = await connect();
    const result = await client.callTool({ arguments: { section: 'color' }, name: 'get_design_guide' });
    const text = JSON.stringify(result.content);

    expect(text).toContain('Not a heading');
    expect(text).not.toContain('Use a grid');
  });

  it.each([
    ['list_components', { category: 'overlay' }, 'alert-dialog'],
    ['search_components', { query: '删除确认' }, 'alert-dialog'],
    ['get_example', { example: 'loading', name: 'button' }, 'ButtonLoading'],
    ['get_styling', { name: 'dialog' }, '`content`'],
    ['get_tokens', { group: 'color' }, '#000'],
    ['get_install', { install: 'source', name: 'button' }, 'shadcn@latest add'],
    ['get_changelog', {}, 'No changelog is available']
  ])('answers %s', async (name, args, expected) => {
    const client = await connect();
    const result = await client.callTool({ arguments: args, name });

    expect(result.isError).toBeFalsy();
    expect(JSON.stringify(result.content)).toContain(expected);
  });

  it('reads a component resource', async () => {
    const client = await connect();
    const { contents } = await client.readResource({ uri: 'skyroc://web-ui/components/button' });

    expect(JSON.stringify(contents)).toContain('## Pitfalls');
  });

  it.each([
    ['build-page', { description: 'A login page' }, 'A login page'],
    ['review-ui', { target: 'src/pages' }, 'lint src/pages'],
    ['migrate-from-shadcn', { target: 'src/pages' }, 'lint src/pages']
  ])('fills in the arguments of the %s prompt', async (name, args, expected) => {
    const client = await connect();
    const { messages } = await client.getPrompt({ arguments: args, name });

    expect(JSON.stringify(messages)).toContain(expected);
  });
});
