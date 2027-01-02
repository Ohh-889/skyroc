import react from '@vitejs/plugin-react';

/** Options accepted by `@vitejs/plugin-react`. React 官方 Vite 插件支持的配置。 */
export type SetupAdminReactPluginOptions = NonNullable<Parameters<typeof react>[0]>;

/** Set up React for Vite. Babel handles React Compiler. 为 Vite 配置 React，React Compiler 由 Babel 处理。 */
export function setupAdminReactPlugin(options: SetupAdminReactPluginOptions = {}) {
  return react(options);
}
