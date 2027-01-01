import { describe, expect, it } from 'vitest';

import {
  getChangelog,
  getComponentInfo,
  getComponentStyling,
  getExamples,
  getGuide,
  getInstall,
  getTokens,
  listComponents,
  searchLibrary
} from '../src/commands/queries';
import { LIBRARIES } from '../src/libraries';
import type { LibraryContext } from '../src/resolve';
import { createProject, libraryData } from './fixtures/library';

function createContext(overrides: Partial<LibraryContext> = {}): LibraryContext {
  return {
    cwd: createProject({}),
    data: libraryData,
    entry: LIBRARIES[0]!,
    install: 'package',
    locale: 'en',
    ...overrides
  };
}

function getError(run: () => unknown) {
  try {
    run();
  } catch (error) {
    return error;
  }

  throw new Error('Expected an error');
}

describe('listComponents', () => {
  it('groups components by category and filters without regard to case', () => {
    const { markdown } = listComponents(createContext());

    expect(markdown.indexOf('## general')).toBeLessThan(markdown.indexOf('## overlay'));
    expect(markdown).toContain('- `button`: Triggers an action');
    expect(listComponents(createContext(), 'Overlay').data).toMatchObject([
      { name: 'dialog' },
      { name: 'alert-dialog' }
    ]);
  });

  it('lists the categories when the name is wrong', () => {
    expect(getError(() => listComponents(createContext(), 'nope'))).toMatchObject({
      hint: 'Available: general, overlay.'
    });
  });
});

describe('searchLibrary', () => {
  it('shows which fields matched, and says when nothing does', () => {
    expect(searchLibrary(createContext(), 'confirm deletion').markdown).toContain(
      '- `alert-dialog`: Asks for a decision (advice)'
    );
    expect(searchLibrary(createContext(), 'zzzzz')).toMatchObject({
      data: [],
      markdown: expect.stringContaining('No component matches "zzzzz"')
    });
  });
});

describe('getComponentInfo', () => {
  it('lists example names, or includes their code on request', () => {
    const brief = getComponentInfo(createContext(), 'button').markdown;
    const full = getComponentInfo(createContext(), 'button', true).markdown;

    expect(brief).toContain('Examples: `ButtonLoading`');
    expect(brief).not.toContain('<Button loading />');
    expect(full).toContain('<Button loading />');
  });
});

describe('getExamples', () => {
  it('returns one example, all of them, or a note when there are none', () => {
    expect(getExamples(createContext(), 'button', 'loading').data).toMatchObject([{ name: 'ButtonLoading' }]);
    expect(getExamples(createContext(), 'button').markdown).toContain('### ButtonLoading');
    expect(getExamples(createContext(), 'dialog').markdown).toBe('No examples.');
  });

  it('helps with a wrong example name', () => {
    expect(getError(() => getExamples(createContext(), 'button', 'ButtonLoadin'))).toMatchObject({
      hint: 'Did you mean "ButtonLoading"?'
    });
    expect(getError(() => getExamples(createContext(), 'button', 'zzz'))).toMatchObject({
      hint: 'Available: ButtonLoading.'
    });
    expect(getError(() => getExamples(createContext(), 'dialog', 'zzz'))).toMatchObject({
      hint: 'It has no examples.'
    });
  });
});

describe('getComponentStyling', () => {
  it('keeps only the props and slots that control appearance', () => {
    const button = getComponentStyling(createContext(), 'button').markdown;

    expect(button).toContain('`variant`');
    expect(button).not.toContain('`leading`');
    expect(getComponentStyling(createContext(), 'dialog').markdown).toContain('- `content`');
  });

  it('points to the local styles and hides the config key for copied source', () => {
    const { data, markdown } = getComponentStyling(createContext({ install: 'source' }), 'button');

    expect(markdown).toContain('The styles are in `@/components/button`');
    expect(markdown).not.toContain('ConfigProvider');
    expect(JSON.stringify(data)).not.toContain('configKey');
  });
});

describe('getTokens', () => {
  it('shows dark values and filters by group', () => {
    const { markdown } = getTokens(createContext());

    expect(markdown).toContain('| `background` | `#fff` | `#000` |');
    expect(markdown).toContain('| `md` | `6px` | - |');
    expect(getTokens(createContext(), 'radius').data).toMatchObject([{ name: 'md' }]);
  });

  it('lists the groups when the name is wrong', () => {
    const empty = createContext({ data: { ...libraryData, tokens: [] } });

    expect(getError(() => getTokens(createContext(), 'nope'))).toMatchObject({ hint: 'Available: color, radius.' });
    expect(getError(() => getTokens(empty, 'color'))).toMatchObject({ hint: 'This version contains no tokens.' });
  });
});

describe('getGuide', () => {
  it('lists the guides without a name', () => {
    const empty = createContext({ data: { ...libraryData, guides: [] } });

    expect(getGuide(createContext()).markdown).toBe('- `design`: Design rules');
    expect(getGuide(empty).markdown).toBe('This version contains no guides.');
  });

  it('reads a whole guide, or a section by part of its heading', () => {
    expect(getGuide(createContext(), 'design').markdown).toContain('# Design');
    expect(getGuide(createContext(), 'design', 'lay').markdown).toBe('## Layout\n\nUse a grid.');
  });

  it('helps with a wrong guide or section', () => {
    expect(getError(() => getGuide(createContext(), 'desing'))).toMatchObject({ hint: 'Did you mean "design"?' });
    expect(getError(() => getGuide(createContext(), 'design', 'nope'))).toMatchObject({
      hint: 'Available: Color, Layout.'
    });
  });
});

describe('getInstall', () => {
  it.each([
    ['pnpm-lock.yaml', 'pnpm add'],
    ['yarn.lock', 'yarn add'],
    ['bun.lock', 'bun add'],
    ['package-lock.json', 'npm install']
  ])('uses the package manager of %s', (lockfile, command) => {
    const context = createContext({ cwd: createProject({ [lockfile]: '' }) });

    expect(getInstall(context).data).toMatchObject({ command: `${command} @skyroc/web-ui @skyroc/tailwind-plugin` });
  });

  it('shows only the CSS that the install type needs', () => {
    const packageCss = getInstall(createContext()).markdown;
    const sourceCss = getInstall(createContext({ install: 'source' }), 'button').markdown;

    expect(packageCss).toContain("@import '@skyroc/web-ui/tailwind.css';");
    expect(packageCss).not.toContain('tw-animate-css');
    expect(sourceCss).toContain("@import 'tw-animate-css';");
    expect(sourceCss).not.toContain('@skyroc/web-ui/tailwind.css');
  });

  it('rejects what cannot be installed', () => {
    const { library } = libraryData;
    const packageOnly = { ...libraryData, library: { ...library, installs: library.installs.slice(0, 1) } };

    expect(() => getInstall(createContext({ install: 'source' }))).toThrow(/component name is required/);
    expect(() => getInstall(createContext({ data: packageOnly, install: 'source' }), 'button')).toThrow(
      /cannot be installed as "source"/
    );
  });
});

describe('getChangelog', () => {
  const packageDir = createProject({
    'CHANGELOG.md':
      '# Changelog\n\n## v1.10.0\n\n- Button: new size\n- Dialog: fix focus\n\n## v1.9.0\n\n- Dialog: new slot\n\n## v1.2.0\n\n- First release'
  });

  function getVersions(options: Parameters<typeof getChangelog>[1]) {
    const { data } = getChangelog(createContext({ packageDir }), options);

    return (data as { version: string }[]).map(item => item.version);
  }

  it('compares versions as numbers; `from` is exclusive and `to` is inclusive', () => {
    expect(getVersions({})).toEqual(['v1.10.0', 'v1.9.0', 'v1.2.0']);
    expect(getVersions({ from: '1.9.0' })).toEqual(['v1.10.0']);
    expect(getVersions({ from: '1.2.0', to: '1.9.0' })).toEqual(['v1.9.0']);
  });

  it('keeps only the lines that mention a component', () => {
    const { markdown } = getChangelog(createContext({ packageDir }), { name: 'button' });

    expect(markdown).toBe('## v1.10.0\n\n- Button: new size');
    expect(getChangelog(createContext({ packageDir }), { name: 'alert-dialog' }).markdown).toBe('No matching changes.');
  });

  it('prefers the Chinese file and falls back to the English one', () => {
    const translated = createProject({
      'CHANGELOG.md': '## v1.0.0\n\n- New',
      'CHANGELOG_ZH.md': '## v1.0.0\n\n- 新增'
    });

    expect(getChangelog(createContext({ locale: 'zh', packageDir: translated }), {}).markdown).toContain('新增');
    expect(getChangelog(createContext({ locale: 'zh', packageDir }), {}).markdown).toContain('First release');
  });

  it('explains why there is no changelog', () => {
    expect(getChangelog(createContext(), {}).markdown).toContain('is not installed');
    expect(getChangelog(createContext({ packageDir: createProject({}) }), {}).markdown).toContain(
      'does not include one'
    );
  });
});
