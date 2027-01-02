# @skyroc/web-admin-vite

[English](./README.md) | 简体中文 · [API](#api) · [验证](#验证)

Skyroc Admin 的 Vite 配置预设。在应用根目录的 `vite.config.ts` 里调用 `defineConfig()`，即可配置 React、文件路由、样式、图标、自动导入、开发代理和构建产物。它在 Node.js 中运行。页面、请求客户端、运行时初始化和生产环境转发由应用负责。

## 使用

### 使用完整预设

`pnpm create skyroc my-admin` 生成的独立 Admin 项目已包含以下 `vite.config.ts`。在应用根目录安装依赖并执行 `pnpm dev` 即可启动。

```ts
import { defineConfig } from './vite/index.ts';

export default defineConfig();
```

| 项目                                                                                   | 配置入口的导入路径                           | `@shell` 默认目标          |
| -------------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------- |
| 独立项目                                                                               | `./vite/index.ts`                            | `src/framework`            |
| 仓库内的 `apps/admin`、`apps/admin-example` 或 `pnpm create:admin my-admin` 生成的应用 | `../../packages/web/admin-vite/src/index.ts` | `../../packages/web/admin` |

这是私有源码包，不单独构建或发布。加载配置时应用别名尚未建立，应使用上述相对路径。保留 Vite 默认的 `bundle` 配置加载器，`native` 加载器无法解析这些目录导入。

工作区的 `workspace:*` 开发依赖用于让 Turbo 感知预设变动。独立项目只复制本包的 `src/` 到 `vite/`，构建依赖并入应用的 `devDependencies`，无需安装本包。

模板已提供 `src/pages`、`src/components`、`src/assets/svg-icon`、`src/styles/scss/global.scss` 和 `uno.config.ts`。`src/plugins/assets.ts` 导入 `uno.css` 和 `virtual:svg-icons-register`，`src/features/router/index.ts` 使用生成的路由树。手动接入时需准备相应依赖和文件，或关闭对应预设并调整引用。包声明的 peer 依赖为 Vite ≥ 8 和 Jotai ≥ 2。

### 调整应用配置

用 `application` 修改预设，用 `vite` 补充原生配置。以下工作区示例保留默认扫描目录并增加 Hooks，固定开发端口，只在 `test` 模式的开发服务中开启代理日志。

```ts
import { defineConfig } from '../../packages/web/admin-vite/src/index.ts';

export default defineConfig(config => ({
  application: {
    plugins: {
      autoImport: { dirs: ['src/components/**', 'src/config.ts', 'src/hooks/**'] },
      projectInfo: { message: 'Admin' }
    },
    proxy: {
      enableLog: ({ isPreview, isServe }) => isServe && !isPreview && config?.mode === 'test'
    },
    server: { open: false, port: 9528 }
  },
  vite: { server: { strictPort: true } }
}));
```

在应用的环境文件中配置开发代理。按下例配置，默认预设将 `/proxy-default/users` 转发到 `https://api.example.com/v1/users`，将 `/proxy-auth/login` 转发到 `https://auth.example.com/login`。使用时替换示例地址，并保留应用已使用的服务名。

```dotenv
VITE_BASE_URL=/
VITE_HTTP_PROXY=Y
VITE_PROXY_LOG=N
VITE_SERVICE_BASE_URL=https://api.example.com/v1
VITE_OTHER_SERVICE_BASE_URL='{ auth: "https://auth.example.com" }'
```

### 在已有 Vite 配置中按需组合

保留已有插件和别名时，可单独取用工具函数。以下独立项目示例只配置时间标记和代理，显式传入开发环境判断。若使用完整预设，避免再注册同一插件。

```ts
import process from 'node:process';

import { defineConfig as defineViteConfig, loadEnv } from 'vite';

import {
  createAdminViteProxy,
  createAdminViteServiceConfig,
  getBuildTime,
  setupAdminHtmlPlugin
} from './vite/index.ts';

export default defineViteConfig(({ command, isPreview, mode }) => {
  const env = loadEnv(mode, process.cwd());
  const buildTime = getBuildTime();

  return {
    define: { BUILD_TIME: JSON.stringify(buildTime) },
    plugins: [setupAdminHtmlPlugin({ buildTime })],
    server: {
      proxy: createAdminViteProxy({
        enabled: command === 'serve' && !isPreview && env.VITE_HTTP_PROXY === 'Y',
        serviceConfig: createAdminViteServiceConfig(env)
      })
    }
  };
});
```

## API

[配置入口](#配置入口) · [应用选项](#应用选项) · [环境与代理](#环境与代理) · [构建与时间](#构建与时间) · [插件](#插件) · [图标与自动导入](#图标与自动导入)

所有函数与类型均从上述相对路径具名导入，公开入口为 [src/index.ts](./src/index.ts)。下文的 `ConfigEnv`、`UserConfig`、`UserConfigExport`、`BuildOptions`、`ProxyOptions`、`Plugin` 和 `PluginOption` 来自 `vite`。

### 配置入口

| 调用或类型                                                                  | 契约                                                                                                                                                                                                          |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineConfig<E>()`、`defineConfig<E>(options)`、`defineConfig<E>(factory)` | 均返回 `UserConfigExport`，直接作为 `vite.config.ts` 的默认导出。Vite 加载时调用异步配置函数                                                                                                                  |
| `DefineAdminViteConfig<E>`                                                  | 配置对象 `AdminViteUserConfig<E>` 或工厂 `DefineAdminViteConfigFactory<E>`                                                                                                                                    |
| `AdminViteUserConfig<E>`                                                    | `application?: AdminViteApplicationOptions<E>` 和 `vite?: UserConfig`，均默认 `{}`。原生字段放在 `vite` 内                                                                                                    |
| `DefineAdminViteConfigFactory<E>`                                           | `(config?: ConfigEnv) => AdminViteUserConfig<E>`，也可返回该对象的 Promise。签名中参数可选，预设实际传入 Vite 的 `command: 'serve' \| 'build'`、`mode: string`、`isPreview?: boolean`、`isSsrBuild?: boolean` |

`E extends AdminViteEnv`，默认 `AdminViteEnv`。可用 `defineConfig<AdminViteEnv & { VITE_CDN?: string }>(...)` 为额外变量提供类型。泛型不校验或转换运行时值。

下文用 `Dynamic<T>` 简写固定值 `T` 或同步函数 `(context: AdminViteConfigContext<E>) => T`。这只是文档记法。工厂先执行，可选择目录。动态选项在环境加载后求值，共享以下上下文。

| `AdminViteConfigContext<E>` 字段                             | 含义                                                                 |
| ------------------------------------------------------------ | -------------------------------------------------------------------- |
| `configEnv: ConfigEnv`、`env: E`                             | 原始 Vite 参数和按当前模式加载的环境变量                             |
| `root: string`、`buildTime: string`                          | 预设根目录与本次加载生成的时间字符串                                 |
| `isBuild: boolean`、`isServe: boolean`、`isPreview: boolean` | 分别判断命令为 `build`、命令为 `serve`、是否预览。预览同时满足后两项 |

### 应用选项

`AdminViteApplicationOptions<E>` 的字段及下列子选项均可省略。`MaybePluginConfig<T>` 表示 `false` 或 `T`。省略使用默认值，`false` 通常跳过该段预设，仍可由 Vite 或宿主提供配置。

| 字段                  | 类型                                      | 默认值与作用                                                                                                |
| --------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `root`、`envDir`      | `string`                                  | `root` 默认 `process.cwd()`，用于解析别名。`envDir` 默认 `root`，传给 `loadEnv`。二者均不写入 Vite 同名配置 |
| `base`                | `Dynamic<string \| undefined>`            | 依次按 `base ?? env.VITE_BASE_URL ?? '/'` 取值，保留空字符串                                                |
| `build`               | `CreateAdminBuildOptionsOptions \| false` | [资源命名与分块](#构建与时间)                                                                               |
| `buildTime`           | `GetBuildTimeOptions \| false`            | `false` 仍按默认格式和时区生成时间                                                                          |
| `buildTimeDefineName` | `string \| false`                         | 默认 `BUILD_TIME`，`false` 仅关闭该全局常量。另有 `__DEV__`，值为 `isServe`                                 |
| `css`                 | `AdminViteCssOptions<E> \| false`         | `additionalData?: Dynamic<string>` 默认 `@use "@/styles/scss/global.scss" as *;`，空字符串跳过注入          |
| `resolve`             | `AdminViteResolveOptions \| false`        | 别名和依赖去重，见下文                                                                                      |
| `server`              | `AdminViteServerOptions \| false`         | 开发服务器设置。`false` 同时跳过代理预设                                                                    |
| `preview`             | `AdminVitePreviewOptions \| false`        | 只提供 `port?: number`，默认 `9725`                                                                         |
| `proxy`               | `AdminViteProxyOptions<E> \| false`       | 在 `server.proxy` 中生成[代理规则](#环境与代理)                                                             |
| `plugins`             | `SetupAdminVitePluginsConfig \| false`    | [插件组](#插件)，`false` 同时跳过自定义前置和后置插件                                                       |

| 子选项                                                        | 类型与默认值                                                                                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `server.host`、`server.open`、`server.port`                   | `string \| boolean` 默认 `'0.0.0.0'`，`boolean \| string` 默认 `true`（可指定打开路径），`number` 默认 `9527`                               |
| `server.warmupClientFiles`                                    | `string[]`，默认 `['./index.html', './src/{pages,components}/*']`，传给 `server.warmup.clientFiles`                                         |
| `resolve.srcAlias`、`resolve.rootAlias`、`resolve.shellAlias` | 各为 `string \| false`，分别设置 `@`、`~`、`@shell` 的目标路径。默认 `src`、`.` 和项目对应的 Shell 路径。相对 `root` 解析，`false` 单独关闭 |
| `resolve.dedupeReact`                                         | `boolean`，默认 `true`，对 `react`、`react-dom`、`react/jsx-dev-runtime`、`react/jsx-runtime` 去重                                          |

只要启用 `resolve`，还会对 `i18next`、`react-i18next`、`antd`、`@ant-design/cssinjs`、`@ant-design/icons`、`jotai`、`@tanstack/react-query` 和 `@tanstack/react-router` 去重。`dedupeReact: false` 不影响这组依赖。

### 环境与代理

`AdminViteEnv` 继承 `AdminViteServiceEnv`，以下字段均为可选字符串。预设调用 `loadEnv(mode, envDir)`，读取 `VITE_` 前缀。`.env`、`.env.local`、`.env.<mode>`、`.env.<mode>.local` 按顺序覆盖，进程环境变量优先。

| 环境变量                      | 对应选项与默认行为                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------------------- |
| `VITE_BASE_URL`               | `application.base` 未给出值时使用                                                        |
| `VITE_HTTP_PROXY`             | `proxy.enabled?: Dynamic<boolean>` 默认仅在 `isServe && !isPreview` 且值为 `'Y'` 时开启  |
| `VITE_PROXY_LOG`              | `proxy.enableLog?: Dynamic<boolean>` 默认仅在值为 `'Y'` 时记录请求地址、目标地址和错误   |
| `VITE_SERVICE_BASE_URL`       | `AdminViteServiceEnv` 主服务地址，可包含 API 路径，缺省为 `''`。开启代理前应提供有效地址 |
| `VITE_OTHER_SERVICE_BASE_URL` | `AdminViteServiceEnv` 附加服务名到地址的 JSON5 映射，缺省为空                            |

`AdminViteProxyOptions<E>` 还接受 `serviceConfig?: Dynamic<AdminViteServiceConfig>`，传入后整体替换环境推导结果。例如 `{ baseURL: 'https://api.example.com', proxyPattern: '/api' }`。前缀改变时需同步请求客户端。

| 函数                                                                                                    | 返回值与用途                                                                                 |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `createAdminViteProxyPattern(key?: string)`                                                             | `string`。省略或传空字符串返回 `/proxy-default`，否则返回 `/proxy-${key}`                    |
| `createAdminViteServiceConfig(env: AdminViteServiceEnv, options?: CreateAdminViteServiceConfigOptions)` | `AdminViteServiceConfig`。生成主服务和 `other` 数组，附加服务按键名生成前缀                  |
| `createAdminViteProxy(options: CreateAdminViteProxyOptions)`                                            | `Record<string, ProxyOptions> \| undefined`，直接赋给 `server.proxy`。禁用时返回 `undefined` |

- `AdminViteServiceConfigItem` 必填 `baseURL: string` 和 `proxyPattern: string`。`AdminViteServiceConfig` 继承这两项，另有 `other?: AdminViteServiceConfigItem[]`。
- `CreateAdminViteServiceConfigOptions` 的 `serviceBaseURL?: string`、`otherServiceBaseURL?: Record<string, string> | string` 分别覆盖对应环境变量。对象直接使用。字符串可带外层反引号，若非空字符串无法解析为值全为字符串的对象，则向 stderr 报错并忽略全部附加服务。
- `CreateAdminViteProxyOptions` 必填 `serviceConfig: AdminViteServiceConfig`。直接调用时 `enabled?: boolean` 默认 `true`，`enableLog?: boolean` 默认 `false`，不会自动判断命令或读取环境变量。

### 构建与时间

| 函数                                                                | 返回值与用途                                                                                                                               |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `createAdminBuildOptions(options?: CreateAdminBuildOptionsOptions)` | `BuildOptions`，设置 `build.rollupOptions.output` 的 `assetFileNames`、`chunkFileNames` 和 `manualChunks`                                  |
| `createAdminScssPreprocessorOptions(additionalData: string)`        | 返回 `{ scss: { additionalData, api: 'modern-compiler' } }`，赋给 `css.preprocessorOptions`。直接调用需传入注入文本                        |
| `getBuildTime(options?: GetBuildTimeOptions)`                       | 按调用时刻返回 Day.js 格式化字符串。`format?: string` 默认 `YYYY-MM-DD HH:mm:ss`，`timezone?: string` 默认 `Asia/Shanghai`，使用 IANA 时区 |

| `CreateAdminBuildOptionsOptions` 字段     | 规则                                                                                                                                                                                                |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `imageExtensions?: string[]`              | 默认 `['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp']`，扩展名不带点，区分大小写。按资源首个名称依次判断 CSS、图片、JS、其他，分别输出到 `css/`、`images/`、`js/`、`assets/`，文件名含 `[name]-[hash]` |
| `pagesDirPattern?: string`                | 默认 `/src/pages/`。非入口 chunk 的 `facadeModuleId` 包含此片段时，输出到 `js/pages/<子目录>/`，去掉目录名中的方括号，如 `users/[id]/index.tsx` 对应 `js/pages/users/id/`                           |
| `componentsDirPattern?: string`           | 默认 `/src/components/`。页面未命中时再检查，命中输出到 `js/components/`，其余到 `js/`。均用 `[name]-[hash].js`                                                                                     |
| `manualChunks?: Record<string, string[]>` | 分块名映射到包名列表。同名整组替换，`[]` 取消该组匹配。路径斜杠归一后按完整 `/node_modules/<包名>/` 匹配，首个命中生效，未命中交给打包器                                                            |

默认分组依次为 `antd` → `antd`、`il8n`（小写 L）→ `react-i18next` 和 `i18next`、`react` → `react` 和 `react-dom`、`react-router` → `@tanstack/react-router`。例如 `manualChunks: { charts: ['echarts'] }` 会追加一组。

### 插件

`setupAdminVitePlugins(options: SetupAdminVitePluginsOptions)` 返回 `PluginOption[]`，可直接赋给 Vite 的 `plugins`。必填 `buildTime: string`，可选 `plugins?: SetupAdminVitePluginsConfig`。完整预设自动传入时间，`application.plugins` 对应这里的 `plugins`。

`SetupAdminVitePluginsConfig` 继承 `AdminVitePluginAppendOptions`。`prependPlugins?: PluginOption[]` 和 `appendPlugins?: PluginOption[]` 默认为空，分别在内置插件之前和之后注册。表中各项默认注册，都可以单独设为 `false`。除 `devtools` 外，启用时传选项对象或省略。表格为注册顺序，Vite 会处理嵌套数组、Promise 和插件自身的 `enforce`、`apply`。

| 配置键          | 独立调用 → 返回值                                                        | 参数类型或作用                                                                 |
| --------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `devtools`      | `devtools()`，无单独导出                                                 | `boolean`，注册 TanStack DevTools，运行时面板由宿主挂载                        |
| `router`        | `setupAdminRouterPlugins(options?)` → `(Plugin \| Plugin[])[]`           | `SetupAdminRouterPluginOptions`，生成路由树并拆分代码                          |
| `react`         | `setupAdminReactPlugin(options?)` → `Plugin[]`                           | `SetupAdminReactPluginOptions`，JSX 和 Fast Refresh                            |
| `babel`         | `setupAdminBabelPlugin(options?)` → `Promise<import('rolldown').Plugin>` | `SetupAdminBabelPluginOptions`，Jotai 和 React Compiler                        |
| `unocss`        | `setupAdminUnocss(options?)` → `Plugin[]`                                | `SetupAdminUnocssOptions`，图标类名                                            |
| `unpluginIcon`  | `setupAdminUnpluginIcon(options?)` → `PluginOption[]`                    | `SetupAdminUnpluginIconOptions`，先 SVG 雪碧图，再 React 图标组件              |
| `autoImport`    | `setupAdminAutoImport(options?)` → `Plugin \| Plugin[]`                  | `SetupAdminAutoImportOptions`，自动导入与类型声明                              |
| `html`          | `setupAdminHtmlPlugin(options)` → `Plugin`                               | `SetupAdminHtmlPluginOptions`，组内接受 `Partial<SetupAdminHtmlPluginOptions>` |
| `inspect`       | `vite-plugin-inspect`，无单独导出                                        | 原生 `ViteInspectOptions`，检查模块转换                                        |
| `removeConsole` | `vite-plugin-remove-console`，无单独导出                                 | 原生插件选项，仅构建时移除指定调用                                             |
| `projectInfo`   | `setupAdminProjectInfo(options?)` → `Plugin`                             | `SetupAdminProjectInfoOptions`，在 `buildStart` 输出终端信息                   |

#### 路由与编译

- `SetupAdminRouterPluginOptions` 接受 `@tanstack/router-plugin/vite` 的 `Partial<Config>`，传入字段覆盖默认值。`routesDirectory` 为 `'./src/pages'`，`generatedRouteTree` 为 `'./src/features/router/routeTree.gen.ts'`。`target` 默认 `'react'`（也可选 `'solid'`、`'vue'`），`routeToken` 默认 `'layout'`，`autoCodeSplitting` 默认 `true`。`routeFileIgnorePattern` 用于排除 `components`、`modules` 和加载、错误、未找到等状态视图，默认字符串如下。

  ```text
  (?:^|/)(components|modules)(?:/|$)|(?:^|/)(loading|error|not-found)(?:.tsx?|$)
  ```

- `SetupAdminReactPluginOptions` 原样传给 `@vitejs/plugin-react`。`jsxRuntime` 默认 `'automatic'`，可选 `'classic'`，`jsxImportSource` 默认 `'react'`。`include`、`exclude` 及对应的 `refreshInclude`、`refreshExclude` 支持字符串、正则或二者的数组。`reactRefreshHost?: string` 指定刷新运行时来源。
- `SetupAdminBabelPluginOptions` 接受 `@rolldown/plugin-babel` 选项，如 `plugins`、`include`、`exclude`、`sourceMap`。预设数组依次为 Jotai、用户的 `presets`（默认 `[]`）、`reactCompilerPreset`。`jotai?: boolean` 默认 `true`，将 `atomWithPartial` 识别为 atom 工厂，支持调试标签和热更新。`reactCompiler` 接受 `babel-plugin-react-compiler` 的 `PluginOptions` 或 `false`，默认开启。不要同时启用 React 插件独立的 `compiler` 选项。

#### 构建标记与调试

- `html` 仅在构建时把 `<meta name="buildTime" content="...">` 插入首个字面量 `<head>` 之后。独立调用必填 `buildTime: string`，组内默认继承共享时间，可单独覆盖。`metaName?: string` 默认 `'buildTime'`。插件不转义内容、不去重，只传可信文本。
- `devtools` 使用 `@tanstack/devtools-vite` 的默认配置。其源码位置注入和自定义服务器要求 `mode === 'development'`，模板的 `pnpm dev` 使用 `test` 模式。
- `inspect` 默认 `dev: true`、`build: false`。`outputDir` 默认 `'.vite-inspect'`，`base` 默认跟随 Vite。`include`、`exclude` 可传字符串、正则或数组，`open`、`silent`、`embedded` 默认 `false`，`removeVersionQuery` 默认 `true`。
- `removeConsole` 默认移除 `console.log`，跳过 `node_modules`。`includes` 指定方法名，`external` 排除文件，`externalValue` 保留参数匹配的调用，非空 `custom` 用自定义语句模式替换 `includes`。四项均为可选 `string[]`。
- `projectInfo` 的 `enabled?: boolean` 默认 `true`。`message?: string` 默认是 Skyroc Admin 欢迎语与文档地址。`colors?: [string, string, ...string[]]` 默认 `['#646cff', 'magenta']`。`boxenOptions?: SetupAdminProjectInfoBoxenOptions` 浅合并到 `{ borderColor: '#646cff', borderStyle: 'round', padding: 0.5 }`。接受 Boxen 的 `Options`，排除 `align` 和自定义边框的 `horizontal`、`vertical`，使用 `textAlignment` 及四边和四角字符。

### 图标与自动导入

同一个 `src/assets/svg-icon/logo.svg` 可用于 UnoCSS 类 `icon-local-logo`、React 组件 `<IconLocalLogo />`（解析为 `~icons/local/logo.tsx`）和雪碧图 `#icon-local-logo`。三项插件各自读取 `AdminViteIconOptions`，没有全局图标配置。需要统一时，将同一对象传给 `plugins.unocss`、`plugins.unpluginIcon` 和 `plugins.autoImport`。

| 可选字段                                                 | 默认值与用途                                                                                                           |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `iconPrefix: string`                                     | `'icon'`。UnoCSS 使用 `icon-`，自动导入解析对应的大驼峰组件名                                                          |
| `localIconPrefix: string`                                | `${iconPrefix}-local`。雪碧图 ID 模板为 `${localIconPrefix}-[dir]-[name]`                                              |
| `collectionName: string`                                 | 从 `localIconPrefix` 移除首个 `${iconPrefix}-`，默认 `'local'`。供 CSS、组件加载器和自动导入使用                       |
| `localIconPath: string`                                  | 默认当前工作目录下的 `src/assets/svg-icon`，供 UnoCSS、组件和雪碧图加载。自定义时推荐绝对路径                          |
| `scale: number`、`transformSvg: (svg: string) => string` | 缩放默认 `1`。默认转换只在源码以 `<svg` 加空白开头时插入 `width="1em" height="1em"`。两项用于 CSS 和组件，不处理雪碧图 |

- `SetupAdminUnocssOptions` 另有 `extraProperties?: Record<string, string>`（默认 `{ display: 'inline-block' }`）和 `warn?: boolean`（默认 `true`，缺少图标时警告）。
- `SetupAdminUnpluginIconOptions` 另有 `customDomId?: string`（默认 `'__SVG_ICON_LOCAL__'`）、`inject?: 'body-first' | 'body-last'`（默认 `'body-last'`）和组件的 `defaultClass?: string`（默认 `'inline-block'`）。组件使用 JSX 和 React。
- `SetupAdminAutoImportOptions` 组合 `unplugin-auto-import/vite` 原生选项与 `SetupAdminAutoImportAdminOptions`。后者在图标选项上增加 `antd?: boolean`（默认 `true`）。解析器只使用图标前缀和推导出的集合名，预设专用字段不会透传给原生插件。
- `ResolvedSetupAdminUnocssOptions`、`ResolvedSetupAdminUnpluginIconOptions`、`ResolvedSetupAdminAutoImportOptions` 是以上三个输入类型各自的别名，字段仍可省略。

| `autoImport` 选项 | 默认值与覆盖方式                                                                                                                                                                                                             |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dirs`            | `(string \| { glob: string, types?: boolean })[]`，默认 `['src/components/**', 'src/config.ts']`                                                                                                                             |
| `imports`         | 接受预设名、导入映射、内联预设或其数组。默认 `react`、React 的 `FC` 类型、`react-i18next`、`ahooks`                                                                                                                          |
| `include`、`dts`  | 默认匹配 `.ts`、`.tsx`、`.js`、`.jsx` 及带查询串的拆分模块，支持字符串、正则或数组。`dts: string \| boolean` 默认 `'src/types/auto-imports.d.ts'`，`false` 关闭声明生成                                                      |
| `resolvers`       | 接受单个解析器或数组。先按 `/^A[A-Z]/` 解析 antd（`AButton` → `Button`），再解析图标，最后尝试自定义项。函数接收 `name: string`，可同步或异步返回模块路径、`{ from: string, name?: string, as?: string }` 或空值（继续匹配） |

以下独立项目示例沿用 `local` 集合，将 CSS 和组件图标放大到 1.2 倍，并为 antd 的 `Button` 增加 `UiButton` 别名。

```ts
import { type AdminViteIconOptions, defineConfig } from './vite/index.ts';

const icons: AdminViteIconOptions = { collectionName: 'local', scale: 1.2 };

export default defineConfig({
  application: {
    plugins: {
      autoImport: {
        ...icons,
        resolvers: [name => (name === 'UiButton' ? { from: 'antd', name: 'Button' } : undefined)]
      },
      unocss: icons,
      unpluginIcon: icons
    }
  }
});
```

## 设计

`defineConfig` 先等待工厂返回，再加载环境、生成一次时间、求值动态选项、组装预设，最后执行 `mergeConfig(adminConfig, vite)`。因此 `application.plugins` 可以按功能开关插件，`vite.plugins` 仍是原生数组。独立工具函数可直接接入其他 Vite 配置，不依赖应用运行时。

工作区里不同的 peer 依赖解析结果可能让应用和 Shell 各加载一份库，导致翻译实例、antd 主题上下文或 Jotai store 不共享。`resolve.dedupe` 让两侧使用同一实例。新增共享依赖时也要核对各包对 React 和 React DOM 的声明。

## 行为约定

| 场景               | 预期行为                                                                                                                                                                                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 合并配置           | 原生标量可覆盖预设，普通对象递归合并，插件数组追加。`vite.plugins: []` 无法清空预设。`autoImport.dirs`、`imports`、`include` 在插件内部整项替换，`resolvers` 追加                                                                                               |
| 变更目录或部署路径 | `application.root` 不改变工作目录或图标目录。需要时同时设置 `vite.root`、`vite.envDir` 与 TypeScript `paths`。修改 `base` 不会改写客户端 `VITE_BASE_URL`                                                                                                        |
| 代理开关           | 显式 `enabled` 替换整个默认判断。`enabled: false` 仍求值日志和服务配置，`proxy: false` 或 `server: false` 才跳过。构建产物不包含代理服务器                                                                                                                      |
| 请求转发           | `target = baseURL`，`changeOrigin: true`。只从开头按字面量移除一次前缀，不检查路径段边界。主服务先注册，同前缀后者覆盖前者。避免重叠前缀和附加服务名 `default`                                                                                                  |
| 自定义服务         | 模板的 `src/service/request/index.ts` 按 `import.meta.env.DEV && import.meta.env.VITE_HTTP_PROXY === 'Y'` 决定是否使用代理，`src/utils/service.ts` 独立生成前缀。调整预设时同步两处                                                                             |
| 时间与版本检测     | 预览使用已构建的 JS，`__DEV__` 仍为构建时的 `false`。`src/bootstrap.tsx` 和 `src/plugins/app.tsx` 使用 `BUILD_TIME`。启用更新检测时，`@shell/runtime` 从以 `/` 结尾的基址读取 `index.html`，精确匹配 `buildTime` 元标签。缺失会跳过检测，时间不同会触发更新提示 |
| 关闭或调整插件     | `react: false` 默认一并跳过 Babel，显式 `babel: {}` 可保留。`projectInfo: false` 跳过注册，`projectInfo: { enabled: false }` 只阻止输出。关闭图标组件插件不会关闭自动导入的图标解析器                                                                           |
| 顶层页面分块       | 目前按最后一个 `/` 截取目录。若页面直接位于页面根目录，截取位置为 `-1`，目录会包含去掉末字符的文件名。调整命名时需覆盖这种输入                                                                                                                                  |

## 开发与维护

下表链接指向仓库源码。独立项目中将 `src/` 换成 `vite/` 即可定位本包文件。

| 修改目标                          | 涉及文件                                                                                                                                                                               |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 导出、配置加载、默认值、共享类型  | [index.ts](./src/index.ts)、[config.ts](./src/config.ts)、[types.ts](./src/types.ts)                                                                                                   |
| 构建输出、SCSS、代理、时间        | [build.ts](./src/build.ts)、[proxy.ts](./src/proxy.ts)、[time.ts](./src/time.ts)                                                                                                       |
| 插件开关、顺序、路由、编译        | [plugins/index.ts](./src/plugins/index.ts)、[router.ts](./src/plugins/router.ts)、[react.ts](./src/plugins/react.ts)、[babel.ts](./src/plugins/babel.ts)                               |
| 图标默认值、CSS、雪碧图、自动导入 | [icon-utils.ts](./src/plugins/icon-utils.ts)、[unocss.ts](./src/plugins/unocss.ts)、[unplugin-icon.ts](./src/plugins/unplugin-icon.ts)、[auto-import.ts](./src/plugins/auto-import.ts) |
| HTML 时间标记、终端信息           | [html.ts](./src/plugins/html.ts)、[info.ts](./src/plugins/info.ts)                                                                                                                     |

- 应用专用配置留在 `vite.config.ts`。新增公共插件时，在 `src/plugins/` 定义选项和工厂，同步导出、`SetupAdminVitePluginsConfig`、注册顺序与 `false` 分支。运行所需插件写入 [package.json](./package.json) 的 `dependencies`。
- 修改图标目录或前缀时，核对宿主 `src/utils/icon.ts` 的 glob、`src/config.ts` 的 `VITE_ICON_LOCAL_PREFIX` 和已有组件名。改全局常量时同步 `src/types/global.d.ts` 与使用处。
- 脚手架源码位于 `packages/@core/create-skyroc/src/`。路由默认值与复制范围对应 `maintenance/prepare-template-assets.ts`，复制目标对应 `scaffold/create-admin.ts`，导入路径与 `DEFAULT_SHELL_ALIAS` 对应 `template/materialize.ts` 的 `STANDALONE_REWRITES`。依赖合并见 `template/resolve.ts`，应用版本优先，运行时依赖不重复添加。

## 验证

在 monorepo 根目录运行。预设自身没有测试或构建脚本。脚手架冒烟测试会生成两种项目并检查入口、别名和依赖，不会安装生成项目的依赖。

```bash
pnpm --filter @skyroc/web-admin-vite typecheck
pnpm --filter @skyroc/web-admin-vite lint
pnpm --filter create-skyroc exec vitest run __tests__/create-admin-smoke.test.ts
pnpm --filter skyroc-admin typecheck
pnpm --filter skyroc-admin build
```

在生成的独立项目根目录运行。

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm preview
```

- 开发时在应用根目录运行 `pnpm dev`（`test` 模式），默认访问 `http://localhost:9527/`，`admin-example` 使用 `9528`。未登录时应跳转到 `/login`，确认图标和样式正常，检查路由树与自动导入声明。开启 Inspect 时可访问 `/.vite-inspect/` 查看转换结果。
- `pnpm build` 使用 `prod` 模式。检查 `dist/index.html` 中的 `buildTime` 和 `dist/js/` 分块。`pnpm preview` 默认访问 `http://localhost:9725/`。验证代理时使用开发服务和可访问的后端，核对转发路径与日志。
