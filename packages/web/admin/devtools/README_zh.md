# Devtools

[English](./README.md) | 简体中文 · [API](#api)

Admin Shell 的开发调试工具。TanStack Router 和 Query 共用一个入口，可查看当前路由匹配和请求缓存。Jotai 有独立的 atom 检视面板，还可以把状态快照发送到浏览器的 Redux DevTools 扩展。

宿主应用负责限制加载环境、提供正在使用的实例，并决定主题和按钮位置。模块随 Shell 源码分发，无需单独安装。相同的 `@shell/*` 导入在 monorepo 中指向 `packages/web/admin/*`，在独立项目中指向 `src/framework/*`。

## 使用

### 调整已有项目

仓库的 `apps/admin` 和 `create-skyroc` 生成的 Admin 项目都已接入。直接改 `src/config.ts` 中的 `globalConfig.devtools`，保留 `satisfies AdminDevtoolsConfig` 做类型检查。无需在页面里再次挂载组件。

模板默认开启全部工具，用 `import.meta.env.VITE_APP_TITLE` 命名扩展连接，并把 Jotai 按钮的 `left` 设为 `defaultThemeSettings.sider.width + 8`。这是初始侧栏宽度，不随侧栏折叠变化。`src/App.tsx` 合并配置时用当前 `darkMode` 覆盖 `theme`。

| 调试目标                             | 修改方式                                                                                                             |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| 保留面板，关闭扩展连接               | 只把现有的 `jotai.timeline` 改为 `false`，保留按钮偏移                                                               |
| 只看请求缓存                         | 将 `devtools` 设为 `{ router: false, jotai: false }`                                                                 |
| 只在 Redux DevTools 中查看 atom 变化 | 将 `devtools` 设为 `{ router: false, query: false, jotai: { panel: false, name: 'Orders' } }`，在扩展中选择 `Orders` |
| 将 Jotai 按钮移到右上角              | 在 `jotai` 中设 `position: 'top-right'`，用 `triggerOffset: { top: '1rem', right: 16 }` 替换原偏移                   |

### 自定义应用入口

重写启动流程时，保留下面的导入顺序。只用 TanStack 时，可省略 Jotai 的提前导入，并在 `globalConfig.devtools` 中设 `jotai: false`。

在 `src/main.tsx` 中，等 Jotai 调试工具初始化完成后再导入 `src/bootstrap.tsx`。在此处静态导入 `App`、`@skyroc/core-state` 等模块会导致 store 过早创建。

```ts
async function bootstrap() {
  if (import.meta.env.DEV) {
    await import('@shell/devtools/jotai');
  }

  await import('./bootstrap');
}

bootstrap();
```

如需把模板里的调试组件提取到 `src/Devtools.tsx`，可以使用下面的代码。在 `src/App.tsx` 中用 `import { Devtools } from './Devtools'` 替换原来的 `AdminDevtools` 和 `Devtools` 定义，移除不再使用的导入。在 `QueryClientProvider` 和 `JotaiProvider` 内只挂载一次 `<Devtools />`，与路由组件并列。

```tsx
import type { AdminDevtoolsProps } from '@shell/devtools';
import { useSettingsTheme } from '@shell/theme';
import { globalStore } from '@skyroc/core-state';
import { Suspense, lazy } from 'react';

import { globalConfig } from './config';
import { router } from './features/router';
import { queryClient } from './service/queryClient';

const AdminDevtools = import.meta.env.DEV
  ? lazy(() => import('@shell/devtools').then(mod => ({ default: mod.AdminDevtools })))
  : (_props: AdminDevtoolsProps) => null;

export const Devtools = () => {
  const { darkMode } = useSettingsTheme();

  return (
    <Suspense fallback={null}>
      <AdminDevtools
        config={{ ...globalConfig.devtools, theme: darkMode ? 'dark' : 'light' }}
        queryClient={queryClient}
        router={router}
        store={globalStore}
      />
    </Suspense>
  );
};
```

## API

`@shell/devtools` 具名导出组件 `AdminDevtools` 和下列四个类型。组件接收 `AdminDevtoolsProps`，返回 React 元素或 `null`，不提供事件回调。所有属性和配置字段均可选。

`@shell/devtools/jotai` 是独立的副作用入口，无具名导出。用 `await import('@shell/devtools/jotai')` 等待初始化完成，无需读取返回值。

### AdminDevtoolsProps

| 属性          | 类型                                                         | 省略时的行为                                                              |
| ------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `config`      | `AdminDevtoolsConfig`                                        | 使用 `{}`，按下表的默认值启用工具                                         |
| `router`      | `@tanstack/react-router` 的 `AnyRouter`                      | 不注册 Router 插件                                                        |
| `queryClient` | `@tanstack/react-query` 的 `QueryClient`                     | 不注册 Query 插件                                                         |
| `store`       | `ReturnType<typeof createStore>`，`createStore` 来自 `jotai` | 面板和时间线先取最近的 Jotai Provider 的 store，再回退到 Jotai 默认 store |

Router 和 Query 都需要显式传入应用实例，组件不会从上下文查找它们。只写 `<AdminDevtools />` 时，默认启用 Jotai 面板和扩展连接。

### AdminDevtoolsConfig

| 字段       | 类型                                    | 默认值           | 作用                                                                                |
| ---------- | --------------------------------------- | ---------------- | ----------------------------------------------------------------------------------- |
| `enabled`  | `boolean`                               | `true`           | 总开关，设为 `false` 时组件返回 `null`，时间线也停止                                |
| `router`   | `boolean`                               | `true`           | 传入 `router` 实例时注册 Router 插件                                                |
| `query`    | `boolean`                               | `true`           | 传入 `queryClient` 时注册 Query 插件                                                |
| `position` | 字符串联合类型                          | `'bottom-right'` | TanStack 按钮的初始位置，支持下表列出的四个角以及 `'middle-left'`、`'middle-right'` |
| `theme`    | `'light'` 或 `'dark'`                   | `undefined`      | 传给 TanStack 和 Jotai 面板，省略时模块不指定主题                                   |
| `jotai`    | `boolean` 或 `AdminJotaiDevtoolsConfig` | `true`           | `true` 等同于 `{}`，`false` 同时关闭面板和扩展连接                                  |

### AdminJotaiDevtoolsConfig

传给 `config.jotai`。两个开关互相独立，仅显式传入 `false` 才关闭对应能力。

| 字段            | 类型                              | 默认值           | 作用                                                                                  |
| --------------- | --------------------------------- | ---------------- | ------------------------------------------------------------------------------------- |
| `panel`         | `boolean`                         | `true`           | 显示内嵌面板及其按钮                                                                  |
| `timeline`      | `boolean`                         | `true`           | 向 Redux DevTools 发送 atom 快照，不控制内嵌面板的历史记录                            |
| `name`          | `string`                          | `'skyroc-admin'` | 扩展中的连接名，仅在启用时间线时使用                                                  |
| `position`      | 字符串联合类型                    | `'bottom-left'`  | Jotai 按钮所在角，可选 `'top-left'`、`'top-right'`、`'bottom-left'`、`'bottom-right'` |
| `triggerOffset` | `AdminJotaiDevtoolsTriggerOffset` | `undefined`      | 覆盖按钮距视口边缘的距离，不移动展开的面板                                            |

### AdminJotaiDevtoolsTriggerOffset

`top`、`right`、`bottom`、`left` 均接受 `number` 或 `string`。数字按像素处理（含 `0`），字符串原样写入 CSS，例如 `'calc(1rem + 8px)'`。默认情况下，所选角对应的两边各为 `0.2rem`，另两边为 `unset`。

偏移会替换默认距离。指定的每个方向都会写入样式，换角时应移除旧偏移，避免同时设置左右或上下两边。

## 设计

- **启动与渲染分开。** `jotai-devtools/utils` 让后续调用 `createStore()` 创建的 store 支持检视。`@skyroc/core-state` 在模块加载时就创建 `globalStore`，等到 React 懒加载组件时再初始化已经太晚。
- **按实例组装面板。** 组件按 Router、Query 的顺序注册插件，共用一个 TanStack 按钮。Jotai 的时间线通过独立组件调用 `useAtomsDevtools`，因此隐藏检视面板后仍可记录快照。
- **按需加载界面。** TanStack 容器、各插件面板和 Jotai 面板分别懒加载。Jotai 面板先加载 `jotai-devtools/styles.css`。调试工具使用 `Suspense fallback={null}`，加载时不替换业务页面。

## 行为约定

| 场景                          | 预期行为与排查方式                                                                                                                                                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 关闭全部工具                  | `enabled: false` 只控制渲染，无法撤销已执行的 store 初始化。主入口也依赖 `jotai-devtools/utils`，生产构建应保留两处 `import.meta.env.DEV` 判断                                         |
| 插件或开关变化                | 没有可用插件时不挂载 TanStack 容器。Jotai 两个开关都关时不挂载 Jotai 工具，关闭时间线或卸载时清理订阅                                                                                  |
| Jotai 里找不到 atom           | 检查面板与应用是否共用同一个 store。提前创建的 store 无法补上检视能力，修正导入顺序后需刷新页面。快照只收集已挂载的 atom，默认过滤标记为 `debugPrivate` 的 atom                        |
| atom 缺少可读名称             | 检查 `@skyroc/web-admin-vite` 的 Jotai Babel preset 或手动设置 `atom.debugLabel`。提前导入只负责 store 检视能力                                                                        |
| 未安装或未启用 Redux DevTools | 启用时间线会产生开发环境警告。安装并启用扩展，或设 `timeline: false`，内嵌面板仍可使用                                                                                                 |
| 改了主题或位置却没生效        | Jotai 面板跟随显式传入的 `theme` 更新。TanStack 只在挂载时读取 `theme` 和 `position`，浏览器保存的设置优先。可在面板里调整，或清除 localStorage 的 `tanstack_devtools_settings` 后刷新 |

## 开发与维护

| 修改目标                     | 涉及文件                                                                                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 初始化 Jotai 检视能力        | [jotai.ts](./jotai.ts) 和宿主的 `src/main.tsx`，保留独立的提前加载入口                                                                                                 |
| 新增插件或配置项             | 在 [AdminDevtools.tsx](./AdminDevtools.tsx) 更新类型、默认值和插件注册条件。新插件应有稳定的 ID 和懒加载面板，公开类型同步到 [index.ts](./index.ts)                    |
| 调整 Jotai 按钮定位          | 核对 [AdminDevtools.tsx](./AdminDevtools.tsx) 写入的 `data-position`、`--skyroc-jotai-devtools-trigger-*` 变量与 [AdminDevtools.css](./AdminDevtools.css) 的四角选择器 |
| 修改应用实例、主题或侧栏避让 | 宿主的 `src/App.tsx` 和 `src/config.ts`。Shell 源码会原样复制到独立项目，不能反向导入应用的 `@/*` 或 `~/*`                                                             |

`vite.config.ts` 中的 `application.plugins.devtools` 控制 TanStack 的 Vite 插件。React 组件的总开关是 `config.enabled`。

在仓库中新增运行时依赖时，同时检查 `packages/web/admin/package.json` 和模板 `apps/admin/package.json`。独立项目只复制 Shell 源码，依赖由应用提供。

## 验证

在 monorepo 根目录运行以下命令。Devtools 单测覆盖插件注册、面板配置和 Jotai 时间线。脚手架冒烟测试检查两种生成模式、别名和入口文件。

```bash
pnpm --filter @skyroc/web-admin-shell test __tests__/devtools
pnpm --filter @skyroc/web-admin-shell typecheck
pnpm --filter skyroc-admin typecheck
pnpm --filter create-skyroc test __tests__/create-admin-smoke.test.ts
pnpm --filter skyroc-admin dev
```

在已安装依赖的独立项目根目录运行 `pnpm typecheck` 和 `pnpm dev`。两种环境都可以用以下方式验证默认接入。

1. 未登录时打开开发服务器的 `/login`。打开 TanStack 面板，应能选择 Router 和 Query，Router 显示当前登录路由。
2. 打开 Jotai 面板，切换登录页明暗主题，应能看到主题相关 atom 变化。启用 Redux DevTools 扩展后，在以应用标题命名的连接中检查快照。
3. 将 `jotai.timeline` 设为 `false` 后刷新，Jotai 面板应仍可用，扩展不再收到新快照。
