import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { type LibraryData, SCHEMA_VERSION } from '../../src/schema';

export const libraryData: LibraryData = {
  schemaVersion: SCHEMA_VERSION,
  library: {
    description: { en: 'Web components' },
    installs: [
      { packages: ['@skyroc/web-ui', '@skyroc/tailwind-plugin'], type: 'package' },
      { registry: 'https://example.com/r/{name}.json', type: 'source' }
    ],
    name: 'web-ui',
    package: '@skyroc/web-ui',
    platform: 'web',
    version: '1.2.0'
  },
  guides: [
    {
      content: {
        en: '# Design\n\n## Color\n\nUse `primary` once.\n\n```md\n## Not a heading\n```\n\n## Layout\n\nUse a grid.'
      },
      description: { en: 'Design rules' },
      name: 'design',
      title: { en: 'Design' }
    }
  ],
  tokens: [
    { dark: '#000', group: 'color', name: 'background', value: '#fff' },
    { group: 'radius', name: 'md', value: '6px' }
  ],
  components: [
    {
      api: [
        {
          configKey: 'button',
          inherits: [{ name: 'button' }],
          name: 'Button',
          props: [
            {
              default: "'solid'",
              description: { en: 'Visual style', zh: '视觉样式' },
              name: 'variant',
              required: false,
              type: 'ButtonVariant',
              values: ['solid', 'ghost']
            },
            {
              deprecated: { message: { en: 'Use `leading`.' }, replacement: 'leading' },
              description: { en: 'Icon' },
              name: 'icon',
              required: false,
              type: 'ReactNode'
            },
            { description: { en: 'Before the text' }, name: 'leading', required: false, type: 'string | ReactNode' }
          ]
        },
        { inherits: [{ name: 'Button' }], name: 'ButtonIcon', props: [] }
      ],
      category: 'general',
      description: { en: 'Triggers an action', zh: '触发操作' },
      docs: {
        en: "# Button\n\nIntro.\n\n## Usage\n\n```tsx\nimport { Button, cn } from '@skyroc/web-ui';\n# not a heading\n```\n\n## API\n\nOLD TABLE\n\n## Accessibility\n\nKeep me.\n\n## Notes\n\n- duplicate"
      },
      examples: [
        {
          code: "import { Button, Dialog } from '@skyroc/web-ui';\n\nexport const ButtonLoading = () => <Button loading />;",
          name: 'ButtonLoading'
        }
      ],
      exports: [
        { from: { package: '@skyroc/web-ui', source: 'components/button' }, kind: 'component', name: 'Button' },
        { from: { package: '@skyroc/web-ui', source: 'components/button' }, kind: 'component', name: 'ButtonIcon' },
        { from: { package: '@skyroc/web-ui', source: 'components/button' }, kind: 'type', name: 'ButtonProps' }
      ],
      name: 'button',
      pitfalls: [{ en: '`asChild` ignores `leading`.', zh: '`asChild` 会忽略 `leading`。' }],
      title: { en: 'Button', zh: '按钮' }
    },
    {
      api: [{ configKey: 'dialog', name: 'Dialog', props: [], slots: [{ name: 'content' }] }],
      category: 'overlay',
      description: { en: 'A short task in a modal', zh: '承载短任务的弹窗' },
      docs: { en: 'Dialog docs' },
      examples: [],
      exports: [
        { from: { package: '@skyroc/web-ui', source: 'components/dialog' }, kind: 'component', name: 'Dialog' },
        {
          from: { package: '@skyroc/web-ui/primitives', source: 'components/dialog' },
          kind: 'component',
          name: 'DialogRoot'
        }
      ],
      name: 'dialog',
      related: [{ name: 'alert-dialog', when: { en: 'To confirm a deletion', zh: '删除前需要确认时' } }],
      title: { en: 'Dialog', zh: '对话框' }
    },
    {
      api: [],
      category: 'overlay',
      description: { en: 'Asks for a decision' },
      docs: { en: '' },
      examples: [],
      exports: [
        {
          from: { package: '@skyroc/web-ui', source: 'components/alert-dialog' },
          kind: 'component',
          name: 'AlertDialog'
        }
      ],
      name: 'alert-dialog',
      title: { en: 'AlertDialog' }
    }
  ]
};

type Files = Record<string, unknown>;

/** Create a temporary project from file contents; objects are written as JSON. 按文件内容创建临时项目，对象写为 JSON */
export function createProject(files: Files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skyroc-cli-'));

  for (const [name, content] of Object.entries(files)) {
    const file = path.join(root, name);

    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content));
  }

  return root;
}

/** A project with the package installed. 安装了组件库的项目 */
export function createPackageProject(files: Files = {}) {
  return createProject({
    'node_modules/@skyroc/web-ui/dist/ai/components.json': libraryData,
    'node_modules/@skyroc/web-ui/package.json': { name: '@skyroc/web-ui', version: '1.2.0' },
    'package.json': { dependencies: { '@skyroc/web-ui': '^1.2.0' } },
    ...files
  });
}

/** A project whose components were copied by the shadcn CLI. 由 shadcn CLI 拷贝了组件源码的项目 */
export function createSourceProject(files: Files = {}) {
  return createProject({ 'package.json': { dependencies: { '@skyroc/tailwind-plugin': '^1.0.0' } }, ...files });
}
