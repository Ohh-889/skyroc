import { tanstackRouter } from '@tanstack/router-plugin/vite';
import type { Config } from '@tanstack/router-plugin/vite';

export interface SetupAdminRouterPluginOptions extends Partial<Config> {}

export function setupAdminRouterPlugins(options: SetupAdminRouterPluginOptions = {}) {
  return [
    tanstackRouter({
      autoCodeSplitting: true,
      generatedRouteTree: './src/features/router/routeTree.gen.ts',
      routeFileIgnorePattern: '(?:^|/)(components|modules)(?:/|$)|(?:^|/)(loading|error|not-found)(?:.tsx?|$)',
      routesDirectory: './src/pages',
      routeToken: 'layout',
      target: 'react',
      ...options
    })
  ];
}
