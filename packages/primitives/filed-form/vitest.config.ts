import { COVERAGE_EXCLUDE, baseCoverageConfig, baseTestConfig } from '@skyroc/config/vitest';
import { defineConfig } from 'vitest/config';

/**
 * Test configuration of @skyroc/form
 *
 * Extends the shared Vitest config of the repository and covers the core and React integration tests.
 *
 * @skyroc/form 测试配置
 *
 * 继承仓库共享 Vitest 配置，覆盖 core 和 React 集成测试。
 */
export default defineConfig({
  test: {
    ...baseTestConfig,
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      ...baseCoverageConfig,
      exclude: [...COVERAGE_EXCLUDE, '**/react/index.ts', '**/types.ts']
    }
  }
});
