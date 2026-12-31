import { compile } from 'tailwindcss';
import { describe, expect, it, vi } from 'vitest';

import { builtinColorMap, builtinColors, builtinRadiuses, skyrocUIPlugin } from '../src/index';

type PluginInstance = ReturnType<typeof skyrocUIPlugin>;

function getConfig(plugin: PluginInstance) {
  const config = plugin.config as Record<string, any>;
  return config.theme.extend as {
    borderRadius: Record<string, string>;
    colors: Record<string, any>;
    fontSize: Record<string, [string, string]>;
  };
}

describe('builtinColors / builtinColorMap / builtinRadiuses', () => {
  it('builtinColors 非空且包含 default', () => {
    expect(builtinColors.length).toBeGreaterThan(0);
    expect(builtinColors).toContain('default');
  });

  it('builtinColorMap 与 builtinColors 一一对应，值为 HSL 三元组字符串', () => {
    for (const name of builtinColors) {
      const value = builtinColorMap[name];
      expect(typeof value).toBe('string');
      expect(value).toMatch(/^\d+(\.\d+)?\s+\d+(\.\d+)?%\s+\d+(\.\d+)?%$/);
    }
  });

  it('builtinRadiuses 为预设档位 [0, 0.3, 0.5, 0.75, 1]', () => {
    expect(builtinRadiuses).toEqual([0, 0.3, 0.5, 0.75, 1]);
  });
});

describe('skyrocUIPlugin - config (web 模式默认)', () => {
  it('Web 端跟随 --radius，未定义时回退到 radius 选项', () => {
    const { borderRadius } = getConfig(skyrocUIPlugin({ radius: 1 }));

    expect(borderRadius.lg).toBe('max(0rem, calc(var(--radius, 1rem) + 0rem))');
    expect(borderRadius.md).toBe('max(0rem, calc(var(--radius, 1rem) + -0.125rem))');
    expect(borderRadius.sm).toBe('max(0rem, calc(var(--radius, 1rem) + -0.25rem))');
    expect(borderRadius.xl).toBe('max(0rem, calc(var(--radius, 1rem) + 0.25rem))');
  });

  it('radius 未指定时以 0.5rem 为回退值', () => {
    const { borderRadius } = getConfig(skyrocUIPlugin({ radius: undefined }));

    expect(borderRadius.lg).toContain('var(--radius, 0.5rem)');
  });

  it('native 端使用固定值，小于 0 时截断为 0rem', () => {
    const { borderRadius } = getConfig(skyrocUIPlugin({ platform: 'native', radius: 0 }));

    expect(borderRadius).toEqual({ lg: '0rem', md: '0rem', sm: '0rem', xl: '0.25rem' });
  });

  it('radius: false 时使用固定的默认圆角', () => {
    const { borderRadius } = getConfig(skyrocUIPlugin({ radius: false }));

    expect(borderRadius).toEqual({ lg: '0.5rem', md: '0.375rem', sm: '0.25rem', xl: '0.75rem' });
  });
});

describe('skyrocUIPlugin - config (native 模式)', () => {
  it('platform=native 时颜色变量输出 var(--xxx) 而非 hsl(var(--xxx))', () => {
    const { colors } = getConfig(skyrocUIPlugin({ platform: 'native' }));

    expect(colors.background).toBe('var(--background)');
    expect(colors.primary.DEFAULT).toBe('var(--primary)');
    expect(colors.primary[300]).toBe('var(--primary-300)');
    expect(colors['sidebar-ring']).toBe('var(--sidebar-ring)');
  });
});

describe('skyrocUIPlugin - handler', () => {
  it('调用 addUtilities 注入 preset，调用 addBase 注入主题', () => {
    const addUtilities = vi.fn();
    const addBase = vi.fn();

    const ctx = { addBase, addUtilities } as any;
    (skyrocUIPlugin().handler as (api: any) => void)(ctx);

    expect(addUtilities).toHaveBeenCalledOnce();
    expect(addBase).toHaveBeenCalledOnce();

    const utilities = addUtilities.mock.calls[0][0] as Record<string, unknown>;
    expect(utilities['.flex-center']).toBeDefined();
    expect(utilities['.animate-accordion-down']).toBeDefined();
    expect(utilities['.animate-skeleton-wave']).toBeDefined();

    const base = addBase.mock.calls[0][0] as Record<string, unknown>;
    expect(base[':root']).toBeDefined();
    expect(base['.dark']).toBeDefined();
    expect(base['@keyframes shadcn-skeleton-wave']).toBeDefined();
  });

  it('handler 透传 options：自定义 darkSelector 出现在 addBase 中', () => {
    const addUtilities = vi.fn();
    const addBase = vi.fn();

    const ctx = { addBase, addUtilities } as any;
    (skyrocUIPlugin({ darkSelector: '[data-mode="dark"]' }).handler as (api: any) => void)(ctx);

    const base = addBase.mock.calls[0][0] as Record<string, unknown>;
    expect(base['[data-mode="dark"]']).toBeDefined();
  });

  it('platform=native 时 addBase 中的颜色变量为 hex 且挂在 @variant 上', () => {
    const addUtilities = vi.fn();
    const addBase = vi.fn();

    const ctx = { addBase, addUtilities } as any;
    (skyrocUIPlugin({ platform: 'native' }).handler as (api: any) => void)(ctx);

    const base = addBase.mock.calls[0][0] as Record<string, Record<string, string>>;
    expect(base['@variant light']['--primary']).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('platform=native 时不注入 DOM 专属基础样式（body / .lucide / html.size-*）', () => {
    const addUtilities = vi.fn();
    const addBase = vi.fn();

    const ctx = { addBase, addUtilities } as any;
    (skyrocUIPlugin({ platform: 'native' }).handler as (api: any) => void)(ctx);

    const base = addBase.mock.calls[0][0] as Record<string, unknown>;
    expect(Object.keys(base)).toEqual([':root', '@variant light', '@variant dark']);
  });

  it('globals=false 时不注入全局样式（无 body / *）', () => {
    const addUtilities = vi.fn();
    const addBase = vi.fn();

    const ctx = { addBase, addUtilities } as any;
    (skyrocUIPlugin({ globals: false }).handler as (api: any) => void)(ctx);

    const base = addBase.mock.calls[0][0] as Record<string, unknown>;
    expect(base['*']).toBeUndefined();
    expect(base.body).toBeUndefined();
    expect(base[':root']).toBeDefined();
  });
});

describe('skyrocUIPlugin - dark: 变体', () => {
  async function buildDarkUtility(params: string, css = '') {
    const { build } = await compile(`@plugin "skyroc" ${params}; ${css} @tailwind utilities;`, {
      loadModule: async () => ({ base: '', module: skyrocUIPlugin as any, path: '' })
    });

    return build(['dark:flex']);
  }

  it('默认跟随 .dark，而不是系统外观', async () => {
    const css = await buildDarkUtility('');

    expect(css).toContain('&:where(.dark, .dark *)');
    expect(css).not.toContain('prefers-color-scheme');
  });

  it('跟随自定义 darkSelector', async () => {
    const css = await buildDarkUtility("{ darkSelector: '.night'; }");

    expect(css).toContain('&:where(.night, .night *)');
  });

  it('CSS 中的 @custom-variant dark 优先（Uniwind 依赖这一点）', async () => {
    const css = await buildDarkUtility(
      "{ platform: 'native'; }",
      '@custom-variant light (&:where(.light, .light *)); @custom-variant dark (&:where(.uniwind-dark, .uniwind-dark *));'
    );

    expect(css).toContain('&:where(.uniwind-dark, .uniwind-dark *)');
    expect(css).not.toContain('&:where(.dark, .dark *)');
  });
});
