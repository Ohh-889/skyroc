import { COVERAGE_EXCLUDE, baseCoverageConfig, baseTestConfig } from '@skyroc/config/vitest';
import { defineConfig } from 'vitest/config';

// Shell modules keep logic such as theme algorithms and preset lookups in index.ts files.
// Shell 源码直接按模块存放，主题算法和预设查询等逻辑也在 index.ts 中。
export const ADMIN_COVERAGE = {
  ...baseCoverageConfig,
  include: ['{devtools,i18n,layouts,notification,runtime,theme,ui}/**/*.{ts,tsx}'],
  exclude: [...COVERAGE_EXCLUDE.filter(pattern => pattern !== '**/index.ts'), '**/types.ts', '**/types/**']
};

export default defineConfig({
  resolve: {
    alias: {
      '@shell': import.meta.dirname
    },
    // Peer dependency resolution can install separate copies of Jotai and React with independent contexts.
    // pnpm 会因为 peer 解析分叉装出两份 jotai / react，两份就是两个 context，
    // A useAtom hook cannot see another copy's JotaiProvider. Match admin-vite's DEFAULT_SINGLETON_DEDUPE.
    // <JotaiProvider> 对另一份的 useAtom 不可见。与 admin-vite 的 DEFAULT_SINGLETON_DEDUPE 保持一致。
    dedupe: ['react', 'react-dom', 'jotai']
  },
  test: {
    ...baseTestConfig,
    setupFiles: ['./vitest.setup.ts'],
    coverage: ADMIN_COVERAGE
  }
});
