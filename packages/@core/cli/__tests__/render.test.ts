import { describe, expect, it } from 'vitest';

import { renderComponent } from '../src';
import { libraryData } from './fixtures/library';

const { components, library } = libraryData;
const button = components[0]!;

describe('renderComponent', () => {
  it('puts the import and pitfalls before the usage and drops duplicated sections', () => {
    const markdown = renderComponent(button, library);

    expect(markdown).toContain("import { Button, ButtonIcon } from '@skyroc/web-ui';");
    expect(markdown.indexOf('## Pitfalls')).toBeLessThan(markdown.indexOf('## Usage'));
    expect(markdown).not.toContain('OLD TABLE');
    expect(markdown).not.toContain('- duplicate');
    expect(markdown).toContain('Keep me.');
    expect(markdown).toContain('# not a heading');
    expect(markdown.match(/^# Button$/gm)).toHaveLength(1);
  });

  it('shows allowed values and escapes pipes in tables', () => {
    const markdown = renderComponent(button, library);

    expect(markdown).toContain("| `variant` | `'solid' \\| 'ghost'` | `'solid'` | Visual style |");
    expect(markdown).toContain('**Deprecated**: Use `leading`.');
    expect(markdown).toContain('`button` prop of `ConfigProvider`');
  });

  it('rewrites imports and hides the config layer for copied source', () => {
    const markdown = renderComponent(button, library, { components, install: 'source' });

    expect(markdown).toContain("import { Button } from '@/components/button';");
    expect(markdown).toContain("import { Dialog } from '@/components/dialog';");
    expect(markdown).toContain(
      "// Not part of the copied source; only available in the npm package.\nimport { cn } from '@skyroc/web-ui';"
    );
    expect(markdown).not.toContain('ConfigProvider');
  });

  it('falls back to the other language and can leave out examples', () => {
    const markdown = renderComponent(button, library, { examples: false, locale: 'zh' });

    expect(markdown).toContain('# 按钮');
    expect(markdown).toContain('## 注意事项');
    expect(markdown).toContain('Intro.');
    expect(markdown).not.toContain('ButtonLoading');
  });
});
