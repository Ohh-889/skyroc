import type { TokenData } from '@skyroc/cli';
import { defineConfig } from '@skyroc/cli/build';
import { generateCSSVars, skyrocUIPlugin } from '@skyroc/tailwind-plugin';

const DOCS_ROOT = '../../../docs/web-ui-docs/content/docs';

const DEMO_ROOT = '../../../apps/web-ui-playground/src/app/[[]locale[]]/[(]demo[)]';

type CSSVars = Record<string, Record<string, string>>;

/** Tokens of the default theme. 默认主题的 token */
function createTokens(): TokenData[] {
  const { '.dark': dark = {}, ':root': light = {} } = generateCSSVars({}, true, false) as unknown as CSSVars;

  // `radius: false` gives plain values instead of `calc()`.
  // `radius: false` 输出固定值而不是 `calc()`
  const { theme } = skyrocUIPlugin({ radius: false }).config ?? {};
  const { borderRadius, fontSize } = (theme?.extend ?? {}) as {
    borderRadius: Record<string, string>;
    fontSize: Record<string, [string, string]>;
  };

  const colors = Object.entries(light)
    .filter(([name]) => name !== '--radius')
    .map(([name, value]): TokenData => {
      const darkValue = dark[name];

      return {
        ...(darkValue && darkValue !== value && { dark: `hsl(${darkValue})` }),
        group: 'color',
        name: name.slice(2),
        value: `hsl(${value})`
      };
    });

  return [
    ...colors,
    ...Object.entries(borderRadius).map(([name, value]): TokenData => ({ group: 'radius', name, value })),
    ...Object.entries(fontSize).map(([name, [value]]): TokenData => ({ group: 'font-size', name, value }))
  ];
}

export default defineConfig({
  components: 'src/components',
  configTypes: 'src/preset/config-provider/types.ts',
  demos: `${DEMO_ROOT}/{name}/modules/*.tsx`,
  description: {
    en: 'Accessible React 19 components built on Radix UI and Tailwind CSS 4.',
    zh: '基于 Radix UI 和 Tailwind CSS 4 的 React 19 无障碍组件库。'
  },
  docs: { components: `${DOCS_ROOT}/components`, path: '/components', url: 'https://web-ui-docs.skyroc.me' },
  extras: [
    {
      description: {
        en: 'Sets the theme, size, text direction and default props of the components inside it.',
        zh: '为内部组件统一设置主题、尺寸、文字方向和默认属性。'
      },
      dir: 'src/preset/config-provider',
      docsPath: '/overview/theming',
      name: 'config-provider',
      title: { en: 'ConfigProvider', zh: '全局配置' }
    }
  ],
  guides: [
    { file: { en: 'DESIGN.md' }, name: 'design' },
    { file: { zh: `${DOCS_ROOT}/overview/getting-started.mdx` }, name: 'installation' },
    { file: { zh: `${DOCS_ROOT}/overview/theming.mdx` }, name: 'theming' },
    { file: { zh: `${DOCS_ROOT}/overview/usage-guides/component-decisions.mdx` }, name: 'component-choice' }
  ],
  installs: [
    { packages: ['@skyroc/web-ui', '@skyroc/tailwind-plugin'], type: 'package' },
    { registry: 'https://ui-play.skyroc.me/r/{name}.json', type: 'source' }
  ],
  name: 'web-ui',
  packageEntries: {
    '@skyroc/web-ui': 'src/index.ts',
    '@skyroc/web-ui/primitives': 'src/components/index.ts'
  },
  platform: 'web',
  presets: 'src/preset',
  tokens: createTokens
});
