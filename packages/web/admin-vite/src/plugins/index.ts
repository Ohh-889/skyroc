import { devtools } from '@tanstack/devtools-vite';
import type { PluginOption } from 'vite';
import inspect from 'vite-plugin-inspect';
import removeConsole from 'vite-plugin-remove-console';

import type { AdminVitePluginAppendOptions, MaybePluginConfig } from '../types.ts';
import { type SetupAdminAutoImportOptions, setupAdminAutoImport } from './auto-import.ts';
import { type SetupAdminBabelPluginOptions, setupAdminBabelPlugin } from './babel.ts';
import { type SetupAdminHtmlPluginOptions, setupAdminHtmlPlugin } from './html.ts';
import { type SetupAdminProjectInfoOptions, setupAdminProjectInfo } from './info.ts';
import { type SetupAdminReactPluginOptions, setupAdminReactPlugin } from './react.ts';
import { type SetupAdminRouterPluginOptions, setupAdminRouterPlugins } from './router.ts';
import { type SetupAdminUnocssOptions, setupAdminUnocss } from './unocss.ts';
import { type SetupAdminUnpluginIconOptions, setupAdminUnpluginIcon } from './unplugin-icon.ts';

type InspectOptions = NonNullable<Parameters<typeof inspect>[0]>;
type RemoveConsoleOptions = NonNullable<Parameters<typeof removeConsole>[0]>;

export * from './auto-import.ts';
export * from './babel.ts';
export * from './html.ts';
export * from './info.ts';
export * from './react.ts';
export * from './router.ts';
export * from './unocss.ts';
export * from './unplugin-icon.ts';

/** Set any built-in plugin to `false` to skip it. 将任一内置插件设为 `false` 即可跳过注册。 */
export interface SetupAdminVitePluginsConfig extends AdminVitePluginAppendOptions {
  /** Automatic imports for hooks, components and icons. Hook、组件和图标的自动导入配置。 */
  autoImport?: MaybePluginConfig<SetupAdminAutoImportOptions>;

  /** Babel transforms for React Compiler and Jotai. React Compiler 和 Jotai 的 Babel 转换配置。 */
  babel?: MaybePluginConfig<SetupAdminBabelPluginOptions>;

  /** Enable the TanStack DevTools plugin. 是否启用 TanStack DevTools 插件。 */
  devtools?: boolean;

  /** Build timestamp and meta tag name for HTML. 写入 HTML 的构建时间及 meta 标签名称。 */
  html?: MaybePluginConfig<Partial<SetupAdminHtmlPluginOptions>>;

  /** Inspect module transformations by Vite plugins. 查看 Vite 插件对模块的转换过程。 */
  inspect?: MaybePluginConfig<InspectOptions>;

  /** Project message displayed in the terminal. 终端中显示的项目信息。 */
  projectInfo?: MaybePluginConfig<SetupAdminProjectInfoOptions>;

  /** Options passed to `@vitejs/plugin-react`. 传给 `@vitejs/plugin-react` 的选项。 */
  react?: MaybePluginConfig<SetupAdminReactPluginOptions>;

  /** Rules for removing console calls. 移除 console 调用的规则。 */
  removeConsole?: MaybePluginConfig<RemoveConsoleOptions>;

  /** TanStack Router route generation and code splitting. TanStack Router 的路由生成和代码拆分配置。 */
  router?: MaybePluginConfig<SetupAdminRouterPluginOptions>;

  /** UnoCSS icon classes and local collection settings. UnoCSS 图标类名与本地图标集配置。 */
  unocss?: MaybePluginConfig<SetupAdminUnocssOptions>;

  /** Local SVG sprite and React icon components. 本地 SVG 雪碧图和 React 图标组件配置。 */
  unpluginIcon?: MaybePluginConfig<SetupAdminUnpluginIconOptions>;
}

/** Inputs for assembling the admin plugin list. 组装管理端插件列表所需的参数。 */
export interface SetupAdminVitePluginsOptions {
  /** Default timestamp for the HTML plugin. HTML 插件使用的默认构建时间。 */
  buildTime: string;

  /** Built-in plugin settings and custom plugin insertion points. 内置插件配置及自定义插件的插入位置。 */
  plugins?: SetupAdminVitePluginsConfig;
}

/** Place built-ins between `prependPlugins` and `appendPlugins`. 将启用的内置插件按顺序放在两组自定义插件之间。 */
export function setupAdminVitePlugins(options: SetupAdminVitePluginsOptions) {
  const { buildTime, plugins: pluginConfig = {} } = options;
  const plugins: PluginOption[] = [...(pluginConfig.prependPlugins ?? [])];
  const enableReactPlugin = pluginConfig.react !== false;

  if (pluginConfig.devtools !== false) {
    plugins.push(devtools());
  }

  if (pluginConfig.router !== false) {
    plugins.push(...setupAdminRouterPlugins(resolvePluginOptions(pluginConfig.router)));
  }

  if (enableReactPlugin) {
    plugins.push(setupAdminReactPlugin(resolvePluginOptions(pluginConfig.react)));
  }

  // With React disabled, pass a Babel options object (even {}) to keep Babel enabled.
  // 关闭 React 插件后，显式传入 Babel 配置对象（包括空对象）即可继续启用 Babel。
  if (pluginConfig.babel !== false && (enableReactPlugin || pluginConfig.babel)) {
    plugins.push(setupAdminBabelPlugin(resolvePluginOptions(pluginConfig.babel)));
  }

  if (pluginConfig.unocss !== false) {
    plugins.push(setupAdminUnocss(resolvePluginOptions(pluginConfig.unocss)));
  }

  if (pluginConfig.unpluginIcon !== false) {
    plugins.push(...setupAdminUnpluginIcon(resolvePluginOptions(pluginConfig.unpluginIcon)));
  }

  if (pluginConfig.autoImport !== false) {
    plugins.push(setupAdminAutoImport(resolvePluginOptions(pluginConfig.autoImport)));
  }

  if (pluginConfig.html !== false) {
    plugins.push(
      setupAdminHtmlPlugin({
        buildTime,
        ...resolvePluginOptions(pluginConfig.html)
      })
    );
  }

  if (pluginConfig.inspect !== false) {
    plugins.push(inspect(resolvePluginOptions(pluginConfig.inspect)));
  }

  if (pluginConfig.removeConsole !== false) {
    plugins.push(removeConsole(resolvePluginOptions(pluginConfig.removeConsole)));
  }

  if (pluginConfig.projectInfo !== false) {
    plugins.push(setupAdminProjectInfo(resolvePluginOptions(pluginConfig.projectInfo)));
  }

  plugins.push(...(pluginConfig.appendPlugins ?? []));

  return plugins;
}

function resolvePluginOptions<T>(config: MaybePluginConfig<T> | undefined): T | undefined {
  if (config === false) return undefined;

  return config;
}
