import { defineConfig } from '../../../src/build';

export default defineConfig({
  components: 'src/components',
  configTypes: 'src/preset/types.ts',
  demos: 'demos/{name}/*.tsx',
  description: { en: 'Fixture' },
  docs: { components: 'docs', path: '/components', url: 'https://example.com' },
  guides: [{ file: { en: 'MISSING.md' }, name: 'design' }],
  installs: [
    { packages: ['fixture-ui'], type: 'package' },
    { registry: 'https://example.com/r/{name}.json', type: 'source' }
  ],
  name: 'fixture',
  packageEntries: { 'fixture-ui': 'src/index.ts', 'fixture-ui/primitives': 'src/components/index.ts' },
  platform: 'web',
  presets: 'src/preset',
  tokens: () => [{ group: 'radius', name: 'md', value: '6px' }]
});
