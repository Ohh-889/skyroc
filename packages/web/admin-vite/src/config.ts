import { resolve } from 'node:path';
import process from 'node:process';

import { defineConfig as defineViteConfig, loadEnv, mergeConfig } from 'vite';
import type { CSSOptions, ConfigEnv, UserConfig, UserConfigExport } from 'vite';

import { createAdminBuildOptions, createAdminScssPreprocessorOptions } from './build.ts';
import type { CreateAdminBuildOptionsOptions } from './build.ts';
import { setupAdminVitePlugins } from './plugins/index.ts';
import type { SetupAdminVitePluginsConfig } from './plugins/index.ts';
import { createAdminViteProxy, createAdminViteServiceConfig } from './proxy.ts';
import type { AdminViteServiceConfig, AdminViteServiceEnv } from './proxy.ts';
import { getBuildTime } from './time.ts';
import type { GetBuildTimeOptions } from './time.ts';
import type { MaybePluginConfig } from './types.ts';

/** A literal value or a function evaluated after loading the environment. 固定值或加载环境变量后求值的函数。 */
type AdminViteConfigValue<T, E extends AdminViteEnv> = T | ((context: AdminViteConfigContext<E>) => T);
type VitePreviewOptions = NonNullable<UserConfig['preview']>;
type ViteServerOptions = NonNullable<UserConfig['server']>;

/** Environment variables used by the admin preset. 管理端预设读取的环境变量。 */
export interface AdminViteEnv extends AdminViteServiceEnv {
  /** Public base path when `application.base` is omitted. 未指定 `application.base` 时使用的公共基础路径。 */
  VITE_BASE_URL?: string;

  /** Set to `Y` to enable the development proxy. 设为 `Y` 时启用开发代理。 */
  VITE_HTTP_PROXY?: string;

  /** Set to `Y` to log proxy requests and errors. 设为 `Y` 时记录代理请求和错误。 */
  VITE_PROXY_LOG?: string;
}

/** Context shared by dynamic preset options for one config load. 本次加载配置时各动态选项共用的上下文。 */
export interface AdminViteConfigContext<E extends AdminViteEnv = AdminViteEnv> {
  /** Timestamp shared by the global constant and the HTML plugin. 全局常量和 HTML 插件共用的构建时间。 */
  buildTime: string;

  /** Original command and mode information from Vite. Vite 传入的原始命令和模式信息。 */
  configEnv: ConfigEnv;

  /** Environment variables loaded for the current mode. 按当前模式加载的环境变量。 */
  env: E;

  /** Whether the command is `build`. 当前是否为 `build` 命令。 */
  isBuild: boolean;

  /** Whether Vite is previewing a build. 是否正在预览构建产物。 */
  isPreview: boolean;

  /** Whether the command is `serve`, including preview. 当前是否为 `serve` 命令，包含预览模式。 */
  isServe: boolean;

  /** Base directory for aliases and default environment lookup. 解析别名和默认查找环境文件的基准目录。 */
  root: string;
}

/** Shared SCSS imports for the application. 应用的全局 SCSS 引入配置。 */
export interface AdminViteCssOptions<E extends AdminViteEnv = AdminViteEnv> {
  /**
   * SCSS prepended to each file. The default imports `@/styles/scss/global.scss`. An empty string skips injection.
   *
   * 在每个 SCSS 文件开头插入的代码，默认引入 `@/styles/scss/global.scss`，传空字符串可跳过注入。
   */
  additionalData?: AdminViteConfigValue<string, E>;
}

/** Overrides for the environment-based proxy defaults. 覆盖从环境变量推导的代理配置。 */
export interface AdminViteProxyOptions<E extends AdminViteEnv = AdminViteEnv> {
  /**
   * By default, proxy requests only during development when `VITE_HTTP_PROXY=Y`. Preview is excluded.
   *
   * 默认仅在开发服务中且 `VITE_HTTP_PROXY=Y` 时启用代理，预览模式除外。
   */
  enabled?: AdminViteConfigValue<boolean, E>;

  /** Override the `VITE_PROXY_LOG` logging switch. 覆盖 `VITE_PROXY_LOG` 控制的代理日志开关。 */
  enableLog?: AdminViteConfigValue<boolean, E>;

  /** Provide service targets and path prefixes directly or via a factory. 直接指定或动态生成服务地址与代理前缀。 */
  serviceConfig?: AdminViteConfigValue<AdminViteServiceConfig, E>;
}

/**
 * Alias paths resolve from the application root. Set an alias to `false` to omit it.
 *
 * 别名路径相对应用根目录解析，设为 `false` 可单独关闭。
 */
export interface AdminViteResolveOptions {
  /**
   * Deduplicate React and its JSX runtimes by default. Other shared dependencies stay deduplicated when disabled.
   *
   * 默认对 React 和 JSX 运行时去重，关闭此项后仍对其他共享依赖去重。
   */
  dedupeReact?: boolean;

  /** Target of `~`, defaulting to the application root. `~` 指向的目录，默认为应用根目录。 */
  rootAlias?: false | string;

  /**
   * The `@shell` alias points to the shared admin shell in this monorepo. `create-skyroc` rewrites the default to
   * `src/framework` in standalone projects.
   *
   * `@shell` 默认指向 monorepo 内共享的管理端框架源码。`create-skyroc` 生成独立项目时会将其改为 `src/framework`。
   */
  shellAlias?: false | string;

  /** Target of `@`, defaulting to `src`. `@` 指向的目录，默认为 `src`。 */
  srcAlias?: false | string;
}

/** Development server startup and warmup settings. 开发服务器的启动和预热配置。 */
export interface AdminViteServerOptions {
  /** Listen address, defaulting to `0.0.0.0`. 监听地址，默认为 `0.0.0.0`。 */
  host?: ViteServerOptions['host'];

  /** Open a browser on startup, optionally at a specific path. 启动时是否打开浏览器，也可指定打开的路径。 */
  open?: ViteServerOptions['open'];

  /** Development port, defaulting to `9527`. 开发服务端口，默认为 `9527`。 */
  port?: ViteServerOptions['port'];

  /** File patterns for client modules Vite transforms in advance. Vite 启动时预先转换的客户端文件匹配规则。 */
  warmupClientFiles?: string[];
}

/** Local preview of the build output. 构建产物的本地预览配置。 */
export interface AdminVitePreviewOptions {
  /** Preview port, defaulting to `9725`. 预览服务端口，默认为 `9725`。 */
  port?: VitePreviewOptions['port'];
}

/** Options for the preset applied before merging the raw Vite config. 合并 Vite 原生配置前使用的管理端预设选项。 */
export interface AdminViteApplicationOptions<E extends AdminViteEnv = AdminViteEnv> {
  /** Public base path. Falls back to `VITE_BASE_URL`, then `/`. 公共基础路径，依次回退到 `VITE_BASE_URL` 和 `/`。 */
  base?: AdminViteConfigValue<string | undefined, E>;

  /** Customize or disable asset naming and chunk grouping. 自定义或关闭资源命名和分块预设。 */
  build?: MaybePluginConfig<CreateAdminBuildOptionsOptions>;

  /**
   * Format and time zone for the build timestamp. Passing `false` still generates a timestamp using the defaults.
   *
   * 构建时间的格式与时区。传入 `false` 时仍会使用默认设置生成时间。
   */
  buildTime?: MaybePluginConfig<GetBuildTimeOptions>;

  /**
   * Name of the global constant, defaulting to `BUILD_TIME`. Setting it to `false` leaves the HTML meta tag intact.
   *
   * 构建时间的全局常量名，默认为 `BUILD_TIME`。设为 `false` 只关闭常量注入，不影响 HTML 元标签。
   */
  buildTimeDefineName?: false | string;

  /** Customize or disable global SCSS injection. 自定义或关闭全局 SCSS 注入。 */
  css?: false | AdminViteCssOptions<E>;

  /** Directory for `loadEnv`, defaulting to the application root. `loadEnv` 读取环境文件的目录，默认为应用根目录。 */
  envDir?: string;

  /** Configure built-in plugins and insert custom ones. 配置内置插件和自定义插件的插入位置。 */
  plugins?: false | SetupAdminVitePluginsConfig;

  /** Customize or disable the preview server preset. 自定义或关闭预览服务器预设。 */
  preview?: false | AdminVitePreviewOptions;

  /** Proxy rules applied only when the server preset is enabled. 仅在开发服务器预设开启时生效的代理规则。 */
  proxy?: false | AdminViteProxyOptions<E>;

  /** Configure module aliases and dependency deduplication. 配置模块别名与依赖去重。 */
  resolve?: false | AdminViteResolveOptions;

  /**
   * Base directory for aliases and environment lookup. Defaults to `process.cwd()` and does not set Vite's `root`.
   *
   * 解析别名和查找环境文件的基准目录，默认为 `process.cwd()`。此选项不会设置 Vite 的 `root`。
   */
  root?: string;

  /** Set to `false` to skip both server defaults and proxy rules. 设为 `false` 会同时跳过开发服务器预设和代理规则。 */
  server?: false | AdminViteServerOptions;
}

/** Admin preset options and native Vite overrides. 管理端预设与 Vite 原生配置。 */
export interface AdminViteUserConfig<E extends AdminViteEnv = AdminViteEnv> {
  /** Configure the Skyroc admin preset. 调整 Skyroc 管理端预设。 */
  application?: AdminViteApplicationOptions<E>;

  /** Raw Vite options merged last via `mergeConfig`. 最后通过 `mergeConfig` 合并的 Vite 原生配置。 */
  vite?: UserConfig;
}

/**
 * Create a config from Vite's command and mode, synchronously or asynchronously.
 *
 * 根据 Vite 命令和模式同步或异步生成配置。
 */
export type DefineAdminViteConfigFactory<E extends AdminViteEnv = AdminViteEnv> = (
  config?: ConfigEnv
) => AdminViteUserConfig<E> | Promise<AdminViteUserConfig<E>>;

/** Configuration object or factory accepted by `defineConfig`. `defineConfig` 接收的配置对象或工厂函数。 */
export type DefineAdminViteConfig<E extends AdminViteEnv = AdminViteEnv> =
  | AdminViteUserConfig<E>
  | DefineAdminViteConfigFactory<E>;

// create-skyroc rewrites this line for standalone projects. Keep its STANDALONE_REWRITES in sync.
// create-skyroc 生成独立项目时会改写这一行，改动时需同步它的 STANDALONE_REWRITES。
const DEFAULT_SHELL_ALIAS = '../../packages/web/admin';

const DEFAULT_SCSS_ADDITIONAL_DATA = '@use "@/styles/scss/global.scss" as *;';

const DEFAULT_REACT_DEDUPE = ['react', 'react-dom', 'react/jsx-dev-runtime', 'react/jsx-runtime'];

// Different peer resolutions can make pnpm install separate copies for the app and a workspace package.
// Each copy has its own module state, including i18n instances, React contexts, style registries and Jotai stores.
// 如果应用和工作区包的 peer 依赖解析结果不同，pnpm 可能会为两者分别安装一份依赖。
// 每份依赖都有独立的模块状态，包括 i18n 实例、React 上下文、样式注册表和 Jotai store。
//
// With two copies of react-i18next, useTranslation() can miss the instance registered by initReactI18next,
// warn with NO_I18NEXT_INSTANCE and render translation keys verbatim.
// 存在两份 react-i18next 时，应用的 useTranslation() 可能读不到包内 initReactI18next 注册的实例，
// 控制台报 NO_I18NEXT_INSTANCE，页面直接显示翻译键。
//
// A second copy of antd can miss AntdProvider's DesignTokenContext and inject default `.css-var-root{--ant-*}` styles.
// 第二份 antd 可能读不到 AntdProvider 的 DesignTokenContext，转而注入默认的 `.css-var-root{--ant-*}` 样式。
//
// Dedupe guards against this. Declare both react and react-dom in each affected package to fix peer resolution.
// 去重可防止上述问题。要解决依赖解析分歧，需在相关包的 package.json 中完整声明 react 和 react-dom。
const DEFAULT_SINGLETON_DEDUPE = [
  'i18next',
  'react-i18next',
  'antd',
  '@ant-design/cssinjs',
  '@ant-design/icons',
  'jotai',
  '@tanstack/react-query',
  '@tanstack/react-router'
];
const DEFAULT_WARMUP_CLIENT_FILES = ['./index.html', './src/{pages,components}/*'];

/** Use the default admin preset. 直接使用管理端默认预设。 */
export function defineConfig<_E extends AdminViteEnv = AdminViteEnv>(): UserConfigExport;
/** Apply the admin preset, then merge `vite` options. 先应用管理端预设，再合并 `vite` 配置。 */
export function defineConfig<E extends AdminViteEnv = AdminViteEnv>(
  userConfig: AdminViteUserConfig<E>
): UserConfigExport;
/**
 * Resolve the factory before loading environment files so it can choose `root` and `envDir` for the current mode.
 *
 * 先执行工厂函数，再加载环境文件，便于按当前模式选择 `root` 和 `envDir`。
 */
export function defineConfig<E extends AdminViteEnv = AdminViteEnv>(
  userConfig: DefineAdminViteConfigFactory<E>
): UserConfigExport;
export function defineConfig<E extends AdminViteEnv = AdminViteEnv>(
  userConfig?: DefineAdminViteConfig<E>
): UserConfigExport {
  return defineViteConfig(async configEnv => {
    const options = await resolveUserConfig(userConfig, configEnv);
    const application = options.application ?? {};
    const root = application.root ?? process.cwd();
    const env = loadEnv(configEnv.mode, application.envDir ?? root) as unknown as E;
    const buildTime = createBuildTime(application.buildTime);
    const context: AdminViteConfigContext<E> = {
      buildTime,
      configEnv,
      env,
      isBuild: configEnv.command === 'build',
      isPreview: Boolean(configEnv.isPreview),
      isServe: configEnv.command === 'serve',
      root
    };
    const adminConfig = createAdminApplicationConfig(application, context);

    return mergeConfig(adminConfig, options.vite ?? {});
  });
}

async function resolveUserConfig<E extends AdminViteEnv>(
  userConfig: DefineAdminViteConfig<E> | undefined,
  configEnv: ConfigEnv
) {
  if (typeof userConfig === 'function') {
    return (await userConfig(configEnv)) ?? {};
  }

  return userConfig ?? {};
}

/** Assemble the enabled preset sections from one context. 用同一份上下文生成各项已启用的预设。 */
function createAdminApplicationConfig<E extends AdminViteEnv>(
  application: AdminViteApplicationOptions<E>,
  context: AdminViteConfigContext<E>
) {
  const config: UserConfig = {
    base: resolveConfigValue(application.base, context) ?? context.env.VITE_BASE_URL ?? '/'
  };

  if (application.build !== false) {
    config.build = createAdminBuildOptions(resolvePluginOptions(application.build));
  }

  const css = createCssOptions(application.css, context);
  if (css) {
    config.css = css;
  }

  config.define = {
    __DEV__: JSON.stringify(context.isServe)
  };

  if (application.buildTimeDefineName !== false) {
    config.define = {
      ...config.define,
      [application.buildTimeDefineName ?? 'BUILD_TIME']: JSON.stringify(context.buildTime)
    };
  }

  if (application.plugins !== false) {
    config.plugins = setupAdminVitePlugins({
      buildTime: context.buildTime,
      plugins: application.plugins
    });
  }

  if (application.preview !== false) {
    config.preview = {
      port: 9725,
      ...application.preview
    };
  }

  if (application.resolve !== false) {
    config.resolve = createResolveOptions(application.resolve, context.root);
  }

  if (application.server !== false) {
    config.server = createServerOptions(application.server, application.proxy, context);
  }

  return config;
}

function createBuildTime(config: MaybePluginConfig<GetBuildTimeOptions> | undefined) {
  return getBuildTime(resolvePluginOptions(config));
}

function createCssOptions<E extends AdminViteEnv>(
  css: AdminViteApplicationOptions<E>['css'],
  context: AdminViteConfigContext<E>
): CSSOptions | undefined {
  if (css === false) return undefined;

  const additionalData = resolveConfigValue(css?.additionalData, context) ?? DEFAULT_SCSS_ADDITIONAL_DATA;
  if (!additionalData) return undefined;

  return {
    preprocessorOptions: createAdminScssPreprocessorOptions(additionalData)
  };
}

function createResolveOptions(
  resolveOptions: AdminViteResolveOptions | undefined,
  root: string
): UserConfig['resolve'] {
  const {
    dedupeReact = true,
    rootAlias = '.',
    shellAlias = DEFAULT_SHELL_ALIAS,
    srcAlias = 'src'
  } = resolveOptions ?? {};
  const alias: Record<string, string> = {};

  if (srcAlias !== false) {
    alias['@'] = resolve(root, srcAlias);
  }

  if (rootAlias !== false) {
    alias['~'] = resolve(root, rootAlias);
  }

  if (shellAlias !== false) {
    alias['@shell'] = resolve(root, shellAlias);
  }

  return {
    alias,
    dedupe: [...(dedupeReact ? DEFAULT_REACT_DEDUPE : []), ...DEFAULT_SINGLETON_DEDUPE]
  };
}

function createServerOptions<E extends AdminViteEnv>(
  server: false | AdminViteServerOptions | undefined,
  proxy: false | AdminViteProxyOptions<E> | undefined,
  context: AdminViteConfigContext<E>
): UserConfig['server'] {
  const { host = '0.0.0.0', open = true, port = 9527, warmupClientFiles = DEFAULT_WARMUP_CLIENT_FILES } = server || {};
  const serverOptions: UserConfig['server'] = {
    host,
    open,
    port,
    warmup: {
      clientFiles: warmupClientFiles
    }
  };
  const proxyOptions = createProxyOptions(proxy, context);

  if (proxyOptions) {
    serverOptions.proxy = proxyOptions;
  }

  return serverOptions;
}

function createProxyOptions<E extends AdminViteEnv>(
  proxy: false | AdminViteProxyOptions<E> | undefined,
  context: AdminViteConfigContext<E>
): ViteServerOptions['proxy'] | undefined {
  if (proxy === false) return undefined;

  return createAdminViteProxy({
    enabled:
      resolveConfigValue(proxy?.enabled, context) ??
      (context.isServe && !context.isPreview && context.env.VITE_HTTP_PROXY === 'Y'),
    enableLog: resolveConfigValue(proxy?.enableLog, context) ?? context.env.VITE_PROXY_LOG === 'Y',
    serviceConfig: resolveConfigValue(proxy?.serviceConfig, context) ?? createAdminViteServiceConfig(context.env)
  });
}

function resolvePluginOptions<T>(config: MaybePluginConfig<T> | undefined): T | undefined {
  if (config === false) return undefined;

  return config;
}

function resolveConfigValue<T, E extends AdminViteEnv>(
  value: AdminViteConfigValue<T, E> | undefined,
  context: AdminViteConfigContext<E>
): T | undefined {
  if (typeof value === 'function') {
    return (value as (context: AdminViteConfigContext<E>) => T)(context);
  }

  return value;
}
