import path from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { getComponentInfo, getInstall } from '../src/commands/queries';
import { resolveContext } from '../src/resolve';
import { createPackageProject, createProject, createSourceProject, libraryData } from './fixtures/library';

function mockFetch(status: number, body: unknown = null) {
  const fetchMock = vi.fn(async (_url: string) => Response.json(body, { status }));

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('resolveContext', () => {
  it('reads the data of the installed package, also from a subfolder', async () => {
    const root = createPackageProject({ 'src/index.ts': '' });
    const context = await resolveContext({ cwd: path.join(root, 'src') });

    expect(context.install).toBe('package');
    expect(context.notice).toBeUndefined();
    expect(context.data.library.version).toBe('1.2.0');
  });

  it('uses online data for copied source and says that local source wins', async () => {
    const fetchMock = mockFetch(200, libraryData);
    const context = await resolveContext({ cwd: createSourceProject() });

    expect(fetchMock.mock.calls[0]?.[0]).toContain('@skyroc/web-ui@latest/dist/ai/components.json');
    expect(context.install).toBe('source');
    expect(context.notice).toContain('local source wins');

    const info = getComponentInfo(context, 'button');

    expect(JSON.stringify(info.data)).not.toContain('configKey');
    expect(getInstall(context, 'button').markdown).toContain('shadcn@latest add https://example.com/r/button.json');
  });

  it('explains missing online data', async () => {
    vi.stubEnv('SKYROC_DATA_URL', 'https://example.com/{package}/{version}/missing.json');
    mockFetch(404);

    await expect(resolveContext({ cwd: createSourceProject() })).rejects.toThrow(/No component data is published/);
  });

  it('rejects data in another format', async () => {
    const root = createPackageProject({
      'node_modules/@skyroc/web-ui/dist/ai/components.json': { ...libraryData, schemaVersion: 99 }
    });

    await expect(resolveContext({ cwd: root })).rejects.toMatchObject({ hint: 'Update @skyroc/cli.' });
  });

  it('asks for a library when none is found or the name is wrong', async () => {
    const root = createProject({ 'package.json': {} });

    await expect(resolveContext({ cwd: root })).rejects.toThrow(/No Skyroc UI library found/);
    await expect(resolveContext({ cwd: root, lib: 'webui' })).rejects.toMatchObject({ hint: 'Did you mean "web-ui"?' });
  });
});
