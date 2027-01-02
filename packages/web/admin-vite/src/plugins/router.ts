import { tanstackRouter } from '@tanstack/router-plugin/vite';
import type { Config } from '@tanstack/router-plugin/vite';

/** Overrides for the admin routing conventions. 用于覆盖管理端路由约定的 TanStack Router 选项。 */
export interface SetupAdminRouterPluginOptions extends Partial<Config> {}

/**
 * Generate the route tree from `src/pages` with `layout` as the route token and automatic code splitting enabled.
 *
 * 默认从 `src/pages` 生成路由树，使用 `layout` 标识布局路由并启用自动代码拆分。
 */
export function setupAdminRouterPlugins(options: SetupAdminRouterPluginOptions = {}) {
  return [
    tanstackRouter({
      autoCodeSplitting: true,
      generatedRouteTree: './src/features/router/routeTree.gen.ts',
      // Keep page-local components and fallback views out of the route tree.
      // 页面内部组件和加载、错误等状态视图不单独生成路由。
      routeFileIgnorePattern: '(?:^|/)(components|modules)(?:/|$)|(?:^|/)(loading|error|not-found)(?:.tsx?|$)',
      routesDirectory: './src/pages',
      routeToken: 'layout',
      target: 'react',
      ...options
    })
  ];
}
