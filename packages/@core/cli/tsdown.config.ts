import { defineConfig } from 'tsdown';

import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  clean: true,
  dts: true,
  entry: { index: 'src/index.ts', cli: 'src/cli.ts', 'build/index': 'src/build/index.ts' },
  external: Object.keys(pkg.dependencies),
  // Emit `.js`, as declared in package.json; the node platform defaults to `.mjs`.
  // 输出 `.js` 以匹配 package.json 的声明，node 平台默认输出 `.mjs`
  fixedExtension: false,
  minify: false,
  platform: 'node',
  sourcemap: false,
  unbundle: false
});
